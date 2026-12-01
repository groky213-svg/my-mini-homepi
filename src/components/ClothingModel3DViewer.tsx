import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { audio } from '../utils/audio';
import { withBaseUrl } from '../utils/assetUrl';

THREE.Cache.enabled = true;

export type StudioThemeKey = 'cyPink' | 'cyOrange' | 'cream';

interface StudioThemePalette {
  label: string;
  swatch: string;
  bgHex: number;
  bgCss: string;
  fogHex: number;
  floorColor: number;
  ringColor: number;
  hemiSky: number;
  hemiGround: number;
  rimColor: number;
}

const STUDIO_THEMES: Record<StudioThemeKey, StudioThemePalette> = {
  cyPink: {
    label: '핑크 스튜디오',
    swatch: '#ff8cb8',
    bgHex: 0xffeef4,
    bgCss: '#ffeef4',
    fogHex: 0xffeef4,
    floorColor: 0xffd9e7,
    ringColor: 0xff6b9e,
    hemiSky: 0xfff5f9,
    hemiGround: 0xffc9de,
    rimColor: 0xff8fbd
  },
  cyOrange: {
    label: '오렌지 스튜디오',
    swatch: '#ff9654',
    bgHex: 0xfff2e8,
    bgCss: '#fff2e8',
    fogHex: 0xfff2e8,
    floorColor: 0xffdec7,
    ringColor: 0xff7e36,
    hemiSky: 0xfff8f2,
    hemiGround: 0xffcfa8,
    rimColor: 0xff9a5c
  },
  cream: {
    label: '크림 스튜디오',
    swatch: '#ead6c3',
    bgHex: 0xfff8f2,
    bgCss: '#fff8f2',
    fogHex: 0xfff8f2,
    floorColor: 0xf4e8dc,
    ringColor: 0xd6b497,
    hemiSky: 0xffffff,
    hemiGround: 0xe6d4c3,
    rimColor: 0xffb3c9
  }
};

// Reusable module-scoped math vectors (zero GC in render loop)
const _camGoalPos = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _zoomDir = new THREE.Vector3();

const INITIAL_CAMERA_POS = new THREE.Vector3(0, 1.18, 2.85);
const INITIAL_TARGET = new THREE.Vector3(0, 0.98, 0);

function createRadialShadowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(65, 25, 35, 0.55)');
    grad.addColorStop(0.45, 'rgba(80, 35, 45, 0.24)');
    grad.addColorStop(1, 'rgba(80, 35, 45, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function disposeObjectResources(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (mat) {
      const materials = Array.isArray(mat) ? mat : [mat];
      materials.forEach((m) => {
        const record = m as unknown as Record<string, unknown>;
        Object.keys(record).forEach((key) => {
          const val = record[key];
          if (val && typeof val === 'object' && 'isTexture' in val && (val as THREE.Texture).isTexture) {
            (val as THREE.Texture).dispose();
          }
        });
        m.dispose();
      });
    }
  });
}

interface ClothingModel3DViewerProps {
  modelUrl: string;
  modelLabel?: string;
  defaultTheme?: StudioThemeKey;
  onSwitchTo2D?: () => void;
}

export const ClothingModel3DViewer: React.FC<ClothingModel3DViewerProps> = ({
  modelUrl,
  modelLabel,
  defaultTheme = 'cyPink',
  onSwitchTo2D
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [modelSizeMb, setModelSizeMb] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [retrySeed, setRetrySeed] = useState<number>(0);

  const [studioTheme, setStudioTheme] = useState<StudioThemeKey>(defaultTheme);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isHudCollapsed, setIsHudCollapsed] = useState<boolean>(false);
  const [isSoftwareMode, setIsSoftwareMode] = useState<boolean>(false);

  useEffect(() => {
    setStudioTheme(defaultTheme);
  }, [defaultTheme, modelUrl]);

  // Refs synced to Three.js loop without tearing down WebGL
  const autoRotateRef = useRef<boolean>(autoRotate);
  const applyThemeRef = useRef<((theme: StudioThemeKey) => void) | null>(null);
  const resetCameraRef = useRef<(() => void) | null>(null);
  const zoomCameraRef = useRef<((factor: number) => void) | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (requestRenderRef.current) {
      requestRenderRef.current();
    }
  }, [autoRotate]);

  useEffect(() => {
    if (applyThemeRef.current) {
      applyThemeRef.current(studioTheme);
    }
  }, [studioTheme]);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let transitionActive = false;

    setLoadState('loading');
    setLoadProgress(0);
    setModelSizeMb(null);
    setErrorMessage('');

    // Software WebGL probe via GPU renderer string
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    setIsSoftwareMode(isSoftwareGl);
    if (isSoftwareGl) {
      autoRotateRef.current = false;
      setAutoRotate(false);
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance'
      });
    } catch {
      setLoadState('error');
      setErrorMessage('브라우저 WebGL 3D 가속을 초기화할 수 없습니다.');
      return;
    }

    const width = Math.max(mountEl.clientWidth, 320);
    const height = Math.max(mountEl.clientHeight, 320);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.outline = 'none';

    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (!disposed) {
        setLoadState('error');
        setErrorMessage('3D 그래픽 컨텍스트가 일시 중단되었습니다. 다시 시도를 눌러주세요.');
      }
    };
    const handleContextRestored = () => {
      if (!disposed) {
        setRetrySeed((s) => s + 1);
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);

    const initialPalette = STUDIO_THEMES[defaultTheme];

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialPalette.bgHex);
    scene.fog = new THREE.Fog(initialPalette.fogHex, 6.5, 14);

    // Mandatory studio environment reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.copy(INITIAL_CAMERA_POS);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(INITIAL_TARGET);
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.minDistance = 1.15;
    controls.maxDistance = 6.2;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.51;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
    controls.autoRotateSpeed = 1.6;
    controls.update();

    // 3-point warm/cool Cyworld studio lighting rig
    const hemiLight = new THREE.HemisphereLight(
      initialPalette.hemiSky,
      initialPalette.hemiGround,
      0.95
    );
    hemiLight.position.set(0, 6, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5eb, 1.85);
    keyLight.position.set(2.8, 4.4, 3.6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -1.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xfff0e6, 0.72);
    fillLight.position.set(-3.0, 2.2, 2.6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(initialPalette.rimColor, 0.85);
    rimLight.position.set(-2.6, 3.0, -3.4);
    scene.add(rimLight);

    // Studio stage pedestal + trim ring + contact shadow plane
    const pedestalGeo = new THREE.CylinderGeometry(1.12, 1.24, 0.06, 64);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: initialPalette.floorColor,
      roughness: 0.72,
      metalness: 0.05
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.03;
    pedestal.receiveShadow = !isSoftwareGl;
    scene.add(pedestal);

    const trimGeo = new THREE.RingGeometry(1.07, 1.11, 64);
    trimGeo.rotateX(-Math.PI / 2);
    const trimMat = new THREE.MeshStandardMaterial({
      color: initialPalette.ringColor,
      roughness: 0.35,
      metalness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const trimRing = new THREE.Mesh(trimGeo, trimMat);
    trimRing.position.y = 0.002;
    scene.add(trimRing);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const shadowTex = createRadialShadowTexture(maxAniso);
    const shadowGeo = new THREE.PlaneGeometry(1.75, 1.75);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.44
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.position.y = 0.005;
    scene.add(contactShadow);

    // Subtle studio floor horizon disc
    const horizonGeo = new THREE.CircleGeometry(12, 48);
    horizonGeo.rotateX(-Math.PI / 2);
    const horizonMat = new THREE.MeshStandardMaterial({
      color: initialPalette.bgHex,
      roughness: 0.95,
      metalness: 0.0
    });
    const horizonFloor = new THREE.Mesh(horizonGeo, horizonMat);
    horizonFloor.position.y = -0.065;
    scene.add(horizonFloor);

    // Pacing helper for Software WebGL
    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let lastTime = performance.now();

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;
        renderDirty = false;

        controls.autoRotate = !isSoftwareGl && autoRotateRef.current && !transitionActive;

        if (transitionActive) {
          const step = isSoftwareGl ? 1 : 1 - Math.exp(-9 * delta);
          camera.position.lerp(_camGoalPos, step);
          controls.target.lerp(_targetGoal, step);
          if (
            camera.position.distanceTo(_camGoalPos) < 0.008 &&
            controls.target.distanceTo(_targetGoal) < 0.008
          ) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_targetGoal);
            transitionActive = false;
          }
        }

        const didUpdate = controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          const keepSpinning = !isSoftwareGl && autoRotateRef.current;
          if (!disposed && (renderDirty || transitionActive || keepSpinning || (didUpdate && controls.enableDamping))) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    requestRenderRef.current = requestRender;

    const handleControlsStart = () => {
      transitionActive = false;
    };
    const handleControlsChange = () => {
      requestRender();
    };

    controls.addEventListener('start', handleControlsStart);
    controls.addEventListener('change', handleControlsChange);

    applyThemeRef.current = (themeKey: StudioThemeKey) => {
      const palette = STUDIO_THEMES[themeKey];
      scene.background = new THREE.Color(palette.bgHex);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.setHex(palette.fogHex);
      }
      pedestalMat.color.setHex(palette.floorColor);
      trimMat.color.setHex(palette.ringColor);
      horizonMat.color.setHex(palette.bgHex);
      hemiLight.color.setHex(palette.hemiSky);
      hemiLight.groundColor.setHex(palette.hemiGround);
      rimLight.color.setHex(palette.rimColor);
      requestRender();
    };

    resetCameraRef.current = () => {
      _camGoalPos.copy(INITIAL_CAMERA_POS);
      _targetGoal.copy(INITIAL_TARGET);
      transitionActive = true;
      requestRender();
    };

    zoomCameraRef.current = (factor: number) => {
      _zoomDir.copy(camera.position).sub(controls.target);
      const currentDist = _zoomDir.length();
      const nextDist = THREE.MathUtils.clamp(currentDist * factor, controls.minDistance, controls.maxDistance);
      _zoomDir.normalize().multiplyScalar(nextDist);
      _camGoalPos.copy(controls.target).add(_zoomDir);
      _targetGoal.copy(controls.target);
      transitionActive = true;
      requestRender();
    };

    // Load GLB Model
    const loadedGroup = new THREE.Group();
    scene.add(loadedGroup);

    const resolvedModelUrl = withBaseUrl(modelUrl);
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      resolvedModelUrl,
      (gltf) => {
        if (disposed) {
          disposeObjectResources(gltf.scene);
          return;
        }

        const model = gltf.scene;

        // Normalize model size and ground cleanly onto pedestal (y = 0.005)
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scaleFactor = size.y > 0.001 ? 1.92 / size.y : 1.8 / maxDim;
        model.scale.setScalar(scaleFactor);
        model.updateMatrixWorld(true);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const scaledCenter = new THREE.Vector3();
        scaledBox.getCenter(scaledCenter);

        model.position.x -= scaledCenter.x;
        model.position.z -= scaledCenter.z;
        model.position.y -= scaledBox.min.y - 0.006;

        model.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = !isSoftwareGl;
            mesh.receiveShadow = !isSoftwareGl;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((mat) => {
              if (!mat) return;
              mat.side = THREE.DoubleSide;
              if ('envMapIntensity' in mat) {
                (mat as THREE.MeshStandardMaterial).envMapIntensity = 0.85;
              }
              mat.needsUpdate = true;
            });
          }
        });

        loadedGroup.add(model);

        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }

        setLoadProgress(100);
        setLoadState('ready');
        requestRender();
      },
      (xhr) => {
        if (disposed) return;
        const hasTotal = xhr.lengthComputable && xhr.total > 0;
        const fallbackBytes = modelUrl.includes('op-plaid')
          ? 21320000
          : modelUrl.includes('pink-polka')
          ? 20846000
          : modelUrl.includes('nyn-gray-polo')
          ? 20248000
          : 18652220;
        const total = hasTotal ? xhr.total : fallbackBytes;
        if (hasTotal) {
          setModelSizeMb(Math.max(1, Math.round(xhr.total / (1024 * 1024))));
        }
        const pct = Math.min(99, Math.round((xhr.loaded / total) * 100));
        setLoadProgress(pct);
      },
      (err) => {
        if (disposed) return;
        console.error('Failed to load GLB model:', err);
        setLoadState('error');
        setErrorMessage('3D 의상 모델 파일을 불러오는 중 오류가 발생했습니다.');
      }
    );

    // Responsive resize observer (deferred via rAF + updateStyle=false to prevent ResizeObserver loop errors)
    let resizeRafId = 0;
    let lastWidth = width;
    let lastHeight = height;

    const applyResize = () => {
      resizeRafId = 0;
      if (disposed || !mountEl) return;
      const w = Math.max(mountEl.clientWidth, 280);
      const h = Math.max(mountEl.clientHeight, 280);
      if (w === lastWidth && h === lastHeight) return;
      lastWidth = w;
      lastHeight = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };

    const handleResize = () => {
      if (disposed) return;
      if (resizeRafId) {
        cancelAnimationFrame(resizeRafId);
      }
      resizeRafId = requestAnimationFrame(applyResize);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mountEl);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeRafId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlsStart);
      controls.removeEventListener('change', handleControlsChange);
      controls.dispose();

      disposeObjectResources(loadedGroup);
      pedestalGeo.dispose();
      pedestalMat.dispose();
      trimGeo.dispose();
      trimMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      horizonGeo.dispose();
      horizonMat.dispose();
      envTarget.dispose();

      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }

      applyThemeRef.current = null;
      resetCameraRef.current = null;
      zoomCameraRef.current = null;
      requestRenderRef.current = null;
    };
  }, [modelUrl, retrySeed]);

  const activePalette = STUDIO_THEMES[studioTheme];

  return (
    <div
      className="relative w-full h-[390px] sm:h-[460px] border-2 border-[#f497b8] overflow-hidden select-none font-pixel"
      style={{ backgroundColor: activePalette.bgCss }}
    >
      {/* Isolated WebGL Mount Container */}
      <div ref={canvasMountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top-Left Static Header Badge */}
      <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none flex items-center gap-1.5 bg-white/95 border border-[#ff7e36] px-2.5 py-1 rounded-xs shadow-xs text-xs text-[#333]">
        <span className="font-bold text-[#ff7e36]">3D STUDIO</span>
        <span className="text-gray-300">|</span>
        <span className="text-xs text-gray-600 truncate max-w-[180px]">
          {modelLabel || '드래그 회전 · 휠 확대'}
        </span>
      </div>

      {/* Top-Right Quick Actions (2D Switch + HUD Toggle) */}
      <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
        {onSwitchTo2D && (
          <button
            type="button"
            onClick={() => {
              audio.playClickSound();
              onSwitchTo2D();
            }}
            className="bg-white/95 hover:bg-orange-50 border border-[#ccc] px-2.5 py-1 rounded-xs text-xs font-bold text-[#444] shadow-xs cursor-pointer"
          >
            2D 사진으로
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            audio.playClickSound();
            setIsHudCollapsed((prev) => !prev);
          }}
          className="bg-white/95 hover:bg-gray-100 border border-[#ccc] px-2.5 py-1 rounded-xs text-xs font-bold text-[#444] shadow-xs cursor-pointer"
        >
          {isHudCollapsed ? '▴ 컨트롤 열기' : '▾ 컨트롤 접기'}
        </button>
      </div>

      {/* Loading Progress Overlay */}
      {loadState === 'loading' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#fff5ee]/95 p-4">
          <div className="w-full max-w-xs bg-white border-2 border-[#ff7e36] p-3.5 rounded-xs shadow-md flex flex-col gap-2 text-center">
            <div className="text-xs font-bold text-[#ff7e36]">
              🧊 {modelLabel ? `${modelLabel} 불러오는 중...` : '3D 의상 스튜디오 불러오는 중...'}
            </div>
            <div className="w-full h-4 bg-[#ffe8d6] border border-[#ffb98a] rounded-xs overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-[#ff7e36] to-[#ff5e99] transition-all duration-150"
                style={{ width: `${Math.max(6, loadProgress)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span>
                {modelSizeMb ? `고해상도 3D 의상 모델 (약 ${modelSizeMb}MB)` : '고해상도 3D 의상 모델'}
              </span>
              <span className="font-bold text-[#e53e3e]">{loadProgress}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Error Recovery Overlay */}
      {loadState === 'error' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#fff5ee]/95 p-4">
          <div className="w-full max-w-xs bg-white border-2 border-[#e53e3e] p-4 rounded-xs shadow-md flex flex-col gap-2.5 text-center">
            <div className="text-xs font-bold text-[#e53e3e]">3D 뷰어 불러오기 실패</div>
            <p className="text-xs text-gray-600 leading-relaxed">
              {errorMessage || '네트워크 또는 WebGL 환경 문제로 모델을 열지 못했습니다.'}
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  audio.playClickSound();
                  setRetrySeed((s) => s + 1);
                }}
                className="px-3 py-1 bg-[#ff7e36] hover:bg-[#ea580c] text-white text-xs font-bold rounded-xs cursor-pointer"
              >
                다시 시도
              </button>
              {onSwitchTo2D && (
                <button
                  type="button"
                  onClick={() => {
                    audio.playClickSound();
                    onSwitchTo2D();
                  }}
                  className="px-3 py-1 bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700 text-xs font-bold rounded-xs cursor-pointer"
                >
                  2D 사진 보기
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero Mid-Screen Occlusion) */}
      {loadState === 'ready' && !isHudCollapsed && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 max-w-[95%] bg-white/95 border-2 border-[#ff8cb8] rounded-xs shadow-md px-2.5 py-1.5 flex flex-wrap items-center justify-center gap-2 text-xs">
          {/* Studio Theme Swatches */}
          <div className="flex items-center gap-1 pr-2 border-r border-gray-200">
            <span className="text-gray-500 font-bold mr-0.5">배경</span>
            {(Object.keys(STUDIO_THEMES) as StudioThemeKey[]).map((key) => {
              const t = STUDIO_THEMES[key];
              const isSelected = studioTheme === key;
              return (
                <button
                  key={key}
                  type="button"
                  title={t.label}
                  onClick={() => {
                    audio.playClickSound();
                    setStudioTheme(key);
                  }}
                  className={`px-1.5 py-0.5 rounded-xs border font-bold cursor-pointer flex items-center gap-1 ${
                    isSelected
                      ? 'border-[#ff7e36] bg-[#fff5ee] text-[#ea580c]'
                      : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-xs border border-black/20 inline-block"
                    style={{ backgroundColor: t.swatch }}
                  />
                  <span>{key === 'cyPink' ? '핑크' : key === 'cyOrange' ? '오렌지' : '크림'}</span>
                </button>
              );
            })}
          </div>

          {/* Zoom & Rotate & Reset Controls */}
          <div className="flex items-center gap-1">
            {!isSoftwareMode && (
              <button
                type="button"
                onClick={() => {
                  audio.playClickSound();
                  setAutoRotate((prev) => !prev);
                }}
                className={`px-2 py-0.5 rounded-xs border font-bold cursor-pointer ${
                  autoRotate
                    ? 'bg-[#ff7e36] text-white border-[#ea580c]'
                    : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {autoRotate ? '자동회전 ON' : '자동회전 OFF'}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                audio.playClickSound();
                zoomCameraRef.current?.(0.8);
              }}
              className="px-2 py-0.5 bg-white hover:bg-gray-100 border border-gray-300 rounded-xs font-bold text-gray-700 cursor-pointer"
              title="확대"
            >
              확대 +
            </button>
            <button
              type="button"
              onClick={() => {
                audio.playClickSound();
                zoomCameraRef.current?.(1.25);
              }}
              className="px-2 py-0.5 bg-white hover:bg-gray-100 border border-gray-300 rounded-xs font-bold text-gray-700 cursor-pointer"
              title="축소"
            >
              축소 -
            </button>
            <button
              type="button"
              onClick={() => {
                audio.playPinSound();
                resetCameraRef.current?.();
              }}
              className="px-2 py-0.5 bg-[#ffe4ec] hover:bg-[#ffd0e0] border border-[#f497b8] text-[#b83260] rounded-xs font-bold cursor-pointer"
              title="카메라 정면 초기화"
            >
              시점 초기화
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
