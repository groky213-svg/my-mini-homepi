import React, { useEffect, useState } from 'react';
import { PinItem, TasteItem } from '../types';
import { audio } from '../utils/audio';
import { withBaseUrl } from '../utils/assetUrl';
import { ClothingModel3DViewer } from './ClothingModel3DViewer';

interface TasteGalleryProps {
  items: TasteItem[];
  onToggleLike: (itemId: string) => void;
  onToggleScrap: (itemId: string) => void;
  onAddTasteItem: (newItem: TasteItem) => void;
  onScrapPin?: (pin: PinItem) => void;
  initialItemId?: string | null;
  onClearInitialItem?: () => void;
}

export const TasteGallery: React.FC<TasteGalleryProps> = ({
  items,
  onToggleLike,
  onToggleScrap,
  onAddTasteItem,
  onScrapPin,
  initialItemId,
  onClearInitialItem
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'fashion' | 'furniture' | 'room'>('all');
  const [showOnlyScrapped, setShowOnlyScrapped] = useState(false);
  const [selectedItem, setSelectedItem] = useState<TasteItem | null>(null);
  const [activePin, setActivePin] = useState<PinItem | null>(null);
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [isVintageFilterOn, setIsVintageFilterOn] = useState(true);

  // New photo upload modal state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'fashion' | 'furniture' | 'room'>('fashion');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTags, setNewTags] = useState('#Y2K #옛날감성 #빈티지');
  const [draftPins, setDraftPins] = useState<PinItem[]>([]);

  // Pin creation form state
  const [pinDraftPos, setPinDraftPos] = useState<{ x: number; y: number } | null>(null);
  const [pinName, setPinName] = useState('');
  const [pinBrand, setPinBrand] = useState('');
  const [pinPrice, setPinPrice] = useState<number>(45000);
  const [pinUrl, setPinUrl] = useState('https://www.musinsa.com');
  const [pinCategory, setPinCategory] = useState<'fashion' | 'furniture' | 'interior' | 'etc'>('fashion');
  const [scrapNotice, setScrapNotice] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Filter items
  const filteredItems = items.filter((item) => {
    if (showOnlyScrapped && !item.isScrapped) return false;
    if (selectedCategory === 'all') return true;
    return item.category === selectedCategory;
  });

  const handleOpenItem = (item: TasteItem, preferredMode?: '2d' | '3d') => {
    audio.playClickSound();
    setSelectedItem(item);
    setActivePin(item.pins[0] || null);
    if (preferredMode && item.model3dUrl) {
      setViewMode(preferredMode);
    } else if (item.model3dUrl && item.defaultViewMode === '3d') {
      setViewMode('3d');
    } else {
      setViewMode('2d');
    }
  };

  useEffect(() => {
    if (!initialItemId) return;
    const found = items.find((item) => item.id === initialItemId);
    if (found) {
      setSelectedItem(found);
      setActivePin(found.pins[0] || null);
      setViewMode(found.model3dUrl && found.defaultViewMode === '3d' ? '3d' : '2d');
    }
    onClearInitialItem?.();
  }, [initialItemId, items, onClearInitialItem]);

  const handleImageCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPercent = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const yPercent = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setPinDraftPos({ x: xPercent, y: yPercent });
    audio.playPinSound();
  };

  const handleSavePin = () => {
    if (!pinDraftPos || !pinName.trim()) return;
    const newPin: PinItem = {
      id: `pin_${Date.now()}`,
      xPercent: pinDraftPos.x,
      yPercent: pinDraftPos.y,
      itemName: pinName.trim(),
      brand: pinBrand.trim() || '빈티지샵',
      price: pinPrice,
      currency: 'KRW',
      buyUrl: pinUrl.trim() || 'https://www.29cm.co.kr',
      category: pinCategory,
      note: '직접 태그한 아이템'
    };
    setDraftPins([...draftPins, newPin]);
    setPinDraftPos(null);
    setPinName('');
    audio.playAcornSound();
  };

  const handlePublishPhoto = () => {
    if (!newTitle.trim() || !newImageUrl.trim()) {
      setUploadError('사진 제목과 이미지 URL을 모두 입력해 주세요.');
      return;
    }
    setUploadError(null);
    const tagsArray = newTags
      .split(' ')
      .map((t) => (t.startsWith('#') ? t : `#${t}`))
      .filter((t) => t.length > 1);

    const newItem: TasteItem = {
      id: `taste_${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      imageUrl: withBaseUrl(newImageUrl.trim()),
      description: newDescription.trim() || '2000년대 감성 취향 아카이브',
      author: '나 (미니홈피 주인)',
      createdAt: '2004.10.25 18:20',
      likesCount: 1,
      isLiked: false,
      isScrapped: true,
      pins: draftPins,
      moodTags: tagsArray.length > 0 ? tagsArray : ['#Y2K', '#옛날감성', '#빈티지']
    };

    onAddTasteItem(newItem);
    setIsUploadModalOpen(false);
    setNewTitle('');
    setNewImageUrl('');
    setNewDescription('');
    setDraftPins([]);
    setPinDraftPos(null);
    audio.playAcornSound();
  };

  return (
    <div className="w-full flex flex-col gap-3 font-pixel">
      {/* Category Filter & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-[#f4f7fa] border border-[#d2d8e0] rounded-xs text-xs">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            onClick={() => {
              setSelectedCategory('all');
              audio.playClickSound();
            }}
            className={`px-2.5 py-1 rounded-xs transition-colors cursor-pointer ${
              selectedCategory === 'all' && !showOnlyScrapped
                ? 'bg-[#ff7e36] text-white font-bold'
                : 'bg-white border border-[#ccc] text-[#555] hover:bg-gray-100'
            }`}
          >
            전체 ({items.length})
          </button>
          <button
            onClick={() => {
              setSelectedCategory('fashion');
              setShowOnlyScrapped(false);
              audio.playClickSound();
            }}
            className={`px-2.5 py-1 rounded-xs transition-colors cursor-pointer ${
              selectedCategory === 'fashion' && !showOnlyScrapped
                ? 'bg-[#ff7e36] text-white font-bold'
                : 'bg-white border border-[#ccc] text-[#555] hover:bg-gray-100'
            }`}
          >
            Y2K 패션/옷 👗
          </button>
          <button
            onClick={() => {
              setSelectedCategory('furniture');
              setShowOnlyScrapped(false);
              audio.playClickSound();
            }}
            className={`px-2.5 py-1 rounded-xs transition-colors cursor-pointer ${
              selectedCategory === 'furniture' && !showOnlyScrapped
                ? 'bg-[#ff7e36] text-white font-bold'
                : 'bg-white border border-[#ccc] text-[#555] hover:bg-gray-100'
            }`}
          >
            앤틱 가구/소품 🛋️
          </button>
          <button
            onClick={() => {
              setSelectedCategory('room');
              setShowOnlyScrapped(false);
              audio.playClickSound();
            }}
            className={`px-2.5 py-1 rounded-xs transition-colors cursor-pointer ${
              selectedCategory === 'room' && !showOnlyScrapped
                ? 'bg-[#ff7e36] text-white font-bold'
                : 'bg-white border border-[#ccc] text-[#555] hover:bg-gray-100'
            }`}
          >
            90s-00s 방/인테리어 📺
          </button>
          <button
            onClick={() => {
              setShowOnlyScrapped(!showOnlyScrapped);
              audio.playClickSound();
            }}
            className={`px-2.5 py-1 rounded-xs transition-colors cursor-pointer ${
              showOnlyScrapped
                ? 'bg-[#e53e3e] text-white font-bold'
                : 'bg-white border border-[#ccc] text-[#e53e3e] hover:bg-red-50'
            }`}
          >
            ♥ 찜 보관함
          </button>
        </div>

        {/* Vintage Filter Toggle & Upload Button */}
        <div className="flex items-center gap-1.5 ml-auto">
          <button
            onClick={() => {
              setIsVintageFilterOn(!isVintageFilterOn);
              audio.playClickSound();
            }}
            className={`px-2 py-1 rounded-xs text-xs font-bold border cursor-pointer ${
              isVintageFilterOn
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : 'bg-white text-gray-500 border-gray-300'
            }`}
            title="필름 카메라 감성의 날짜 스탬프와 아날로그 색감을 토글합니다"
          >
            🎞️ 필름 감성 {isVintageFilterOn ? 'ON' : 'OFF'}
          </button>

          <button
            onClick={() => {
              audio.playClickSound();
              setUploadError(null);
              setIsUploadModalOpen(true);
            }}
            className="px-3 py-1 bg-[#2b6cb0] hover:bg-[#2c5282] text-white rounded-xs shadow-sm flex items-center gap-1 cursor-pointer font-bold"
          >
            <span>+ 사진 올리고 핀 꽂기</span>
          </button>
        </div>
      </div>

      {/* Taste Photo Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            onClick={() => handleOpenItem(item)}
            className="group relative bg-white border-2 border-[#cbd5e1] p-2.5 rounded-xs shadow-xs hover:border-[#ff7e36] transition-all cursor-pointer flex flex-col"
          >
            {/* Image Thumbnail Container */}
            <div className="relative w-full aspect-[4/3] bg-[#f7f4f0] overflow-hidden border border-[#94a3b8]">
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                className={`w-full h-full group-hover:scale-105 transition-transform duration-300 ${
                  [
                    'taste_y2k_af_henley',
                    'taste_y2k_nyn_polo',
                    'taste_y2k_op_plaid',
                    'taste_y2k_pink_polka'
                  ].includes(item.id)
                    ? 'object-contain'
                    : 'object-cover'
                } ${
                  isVintageFilterOn ? 'sepia-[0.18] contrast-[1.05] brightness-[0.98]' : ''
                }`}
              />

              {/* Vintage Film Camera Date Stamp in glowing orange */}
              {isVintageFilterOn && (
                <div className="absolute bottom-2 right-2 text-[#ff9900] font-mono text-xs font-bold tracking-widest drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] select-none pointer-events-none">
                  '04 10 25
                </div>
              )}

              {/* Pin Hotspots Count Badge */}
              <div className="absolute top-2 left-2 bg-black/80 text-white text-xs px-2 py-0.5 rounded-sm flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#ff4d4d] inline-block" />
                <span>상품 핀 {item.pins.length}개</span>
              </div>

              {/* 3D Model Support Badge */}
              {item.model3dUrl && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenItem(item, '3d');
                  }}
                  className="absolute bottom-2 left-2 bg-gradient-to-r from-[#ff5e99] to-[#ff7e36] text-white border border-white text-xs px-2 py-0.5 rounded-xs font-bold shadow-sm hover:brightness-110 cursor-pointer z-10"
                  title="3D 의상 모델 뷰어로 바로 열기"
                >
                  {item.defaultViewMode === '3d' ? '🧊 3D 바로 보기' : '🧊 3D 모델 보기'}
                </button>
              )}

              {/* Subtle showcase label for the minimal cream 3D card */}
              {item.id === 'taste_y2k_3d_set_card' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-3 text-center">
                  <div className="bg-white/95 border-2 border-[#ff8cb8] px-3 py-2 rounded-xs shadow-sm flex flex-col items-center gap-1">
                    <span className="text-sm">🧥✨</span>
                    <span className="text-xs font-bold text-[#ff5e99]">
                      Y2K 의상 세트 3D 쇼룸
                    </span>
                    <span className="text-xs text-gray-600">
                      클릭하여 360° 3D 모델 열기
                    </span>
                  </div>
                </div>
              )}

              {/* Category Tag */}
              <div className="absolute top-2 right-2 bg-white/95 border border-black/20 text-[#333] text-xs px-1.5 py-0.5 rounded-sm font-bold">
                {item.category === 'fashion' ? 'Y2K의류' : item.category === 'furniture' ? '빈티지가구' : '레트로룸'}
              </div>

              {/* Hover Instruction */}
              <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="bg-white text-black text-xs px-3 py-1.5 rounded shadow-md font-bold">
                  {item.model3dUrl && item.defaultViewMode === '3d'
                    ? '클릭 시 3D 모델 바로 보기 ↗'
                    : item.model3dUrl
                    ? '2D 사진 & 3D 모델 보기 ↗'
                    : '사진 보고 물건 구매하기 ↗'}
                </span>
              </div>
            </div>

            {/* Photo Info */}
            <div className="mt-2 flex flex-col gap-1">
              <h4 className="text-xs font-bold text-gray-800 line-clamp-1 group-hover:text-[#ff7e36] transition-colors">
                {item.title}
              </h4>
              <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">{item.description}</p>

              {/* Tags & Action Bar */}
              <div className="mt-1 pt-1 border-t border-dashed border-[#e2e8f0] flex items-center justify-between text-xs">
                <div className="text-[#3182ce] truncate max-w-[65%]">
                  {item.moodTags.slice(0, 3).join(' ')}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLike(item.id);
                      audio.playPinSound();
                    }}
                    className={`cursor-pointer ${item.isLiked ? 'text-red-500 font-bold' : 'text-gray-400 hover:text-red-400'}`}
                  >
                    ♥ {item.likesCount}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleScrap(item.id);
                      audio.playAcornSound();
                    }}
                    className={`cursor-pointer ${item.isScrapped ? 'text-[#ff7e36] font-bold' : 'text-gray-400 hover:text-[#ff7e36]'}`}
                  >
                    [스크랩]
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="w-full p-8 text-center bg-white border border-[#e2e8f0] text-gray-500 text-xs">
          등록된 사진이 없습니다. 상단의 [+ 사진 올리고 핀 꽂기] 버튼으로 첫 사진을 등록해보세요!
        </div>
      )}

      {/* ======================================================== */}
      {/* 1. INTERACTIVE PHOTO HOTSPOT DETAIL VIEWER MODAL */}
      {/* ======================================================== */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3">
          <div className="bg-white border-2 border-[#555] rounded-xs shadow-2xl max-w-4xl w-full max-h-[94vh] flex flex-col overflow-hidden">
            {/* Modal Title Bar */}
            <div className="bg-gradient-to-r from-[#ff8838] to-[#f97316] text-white px-3 py-1.5 flex items-center justify-between text-xs font-bold">
              <div className="flex flex-wrap items-center gap-2">
                <span>[취향 뷰어] {selectedItem.title}</span>
                <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded">
                  작성자: {selectedItem.author}
                </span>
              </div>
              <button
                onClick={() => {
                  setSelectedItem(null);
                  setScrapNotice(null);
                  setViewMode('2d');
                }}
                className="hover:bg-black/20 px-2 py-0.5 rounded cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-3 flex flex-col md:flex-row gap-4 bg-[#fcfcfc]">
              {/* Left Column: Interactive 2D Image with Pins OR 3D Model Studio */}
              <div className="w-full md:w-3/5 flex flex-col gap-2">
                {/* 2D <-> 3D View Switcher (shown whenever item has a 3D model) */}
                {selectedItem.model3dUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#fff5ee] border border-[#ffd7be] p-1.5 rounded-xs text-xs">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          audio.playClickSound();
                          setViewMode('2d');
                        }}
                        className={`px-2.5 py-1 rounded-xs font-bold cursor-pointer transition-colors ${
                          viewMode === '2d'
                            ? 'bg-[#ff7e36] text-white shadow-xs'
                            : 'bg-white border border-[#e2e8f0] text-gray-600 hover:bg-orange-50'
                        }`}
                      >
                        📸 2D 사진 & 핀
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          audio.playPinSound();
                          setViewMode('3d');
                        }}
                        className={`px-2.5 py-1 rounded-xs font-bold cursor-pointer transition-colors ${
                          viewMode === '3d'
                            ? 'bg-gradient-to-r from-[#ff5e99] to-[#ff7e36] text-white shadow-xs'
                            : 'bg-white border border-[#f497b8] text-[#d6336c] hover:bg-pink-50'
                        }`}
                      >
                        🧊 3D 모델 보기 (360°)
                      </button>
                    </div>
                    <span className="text-xs text-[#c2410c] hidden sm:inline">
                      {viewMode === '3d' ? '드래그 회전 · 휠 줌 가능' : '3D 입체 뷰 지원'}
                    </span>
                  </div>
                )}

                {viewMode === '3d' && selectedItem.model3dUrl ? (
                  <ClothingModel3DViewer
                    modelUrl={selectedItem.model3dUrl}
                    modelLabel={selectedItem.modelLabel || selectedItem.title}
                    defaultTheme={selectedItem.studioTheme || 'cyPink'}
                    onSwitchTo2D={() => setViewMode('2d')}
                  />
                ) : (
                  <div className="relative border-2 border-[#888] bg-black/5 overflow-hidden select-none">
                    <img
                      src={selectedItem.imageUrl}
                      alt={selectedItem.title}
                      referrerPolicy="no-referrer"
                      className={`w-full h-auto max-h-[480px] min-h-[280px] object-contain block mx-auto ${
                        isVintageFilterOn ? 'sepia-[0.16] contrast-[1.04]' : ''
                      }`}
                    />

                    {/* Date Stamp on modal photo */}
                    {isVintageFilterOn && (
                      <div className="absolute bottom-2 right-3 text-[#ff9900] font-mono text-xs font-bold tracking-widest drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] select-none pointer-events-none">
                        '04 10 25
                      </div>
                    )}

                    {/* Hotspot Pins */}
                    {selectedItem.pins.map((pin, idx) => {
                      const isSelected = activePin?.id === pin.id;
                      return (
                        <div
                          key={pin.id}
                          onClick={() => {
                            setActivePin(pin);
                            audio.playPinSound();
                          }}
                          className="absolute cursor-pointer transition-transform hover:scale-125 z-20"
                          style={{
                            left: `${pin.xPercent}%`,
                            top: `${pin.yPercent}%`,
                            transform: 'translate(-50%, -50%)'
                          }}
                        >
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center shadow-lg border-2 ${
                              isSelected
                                ? 'bg-[#ff2d55] text-white border-white scale-110 ring-4 ring-red-300'
                                : 'bg-[#ff7e36] text-white border-white animate-hotspot'
                            }`}
                          >
                            <span className="text-xs font-bold">{idx + 1}</span>
                          </div>

                          {/* Floating tooltip preview */}
                          {isSelected && (
                            <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-black/90 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap z-30 pointer-events-none">
                              {pin.itemName} (₩{pin.price.toLocaleString()})
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="text-xs text-gray-600 text-center">
                  {viewMode === '3d'
                    ? '💡 마우스로 드래그해 360도 회전하고, 휠 스크롤로 확대해 3D 의상 디테일을 살펴보세요.'
                    : selectedItem.model3dUrl
                    ? '💡 번호 핀을 클릭해 구매 링크를 보거나, 상단 [3D 모델 보기]로 입체 스튜디오를 열 수 있어요!'
                    : '💡 사진 속 번호 핀을 클릭하면 해당 아이템의 상세 정보와 구매 링크를 확인할 수 있습니다.'}
                </div>
              </div>

              {/* Right Column: Selected Pin Shopping Details & Product List */}
              <div className="w-full md:w-2/5 flex flex-col gap-3">
                {scrapNotice && (
                  <div className="px-2.5 py-1.5 bg-[#fff7ed] border border-[#fed7aa] text-[#9a3412] text-xs rounded-xs flex items-center justify-between gap-2">
                    <span>{scrapNotice}</span>
                    <button
                      type="button"
                      onClick={() => setScrapNotice(null)}
                      className="font-bold cursor-pointer shrink-0"
                    >
                      ✕
                    </button>
                  </div>
                )}

                {/* Active Pin Detailed Card */}
                {activePin ? (
                  <div className="border-2 border-[#ff7e36] bg-[#fffaf5] p-3 rounded-xs shadow-sm flex flex-col gap-2">
                    <div className="flex items-center justify-between border-b border-[#ffd7be] pb-1.5 gap-2">
                      <span className="text-xs font-bold text-[#ff7e36] uppercase tracking-wider">
                        ★ 선택된 아이템 정보
                      </span>
                      <span className="text-xs text-gray-700 bg-white border border-[#ffd7be] px-1.5 py-0.5 rounded font-semibold">
                        {activePin.brand}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-gray-900 leading-snug">{activePin.itemName}</h4>
                      <div className="text-sm font-bold text-[#e53e3e] mt-1">
                        ₩ {activePin.price.toLocaleString()} 원
                      </div>
                    </div>

                    {activePin.note && (
                      <p className="text-xs text-gray-600 bg-white/80 p-1.5 border border-dashed border-[#e2e8f0] rounded-xs">
                        "{activePin.note}"
                      </p>
                    )}

                    {/* Action Buttons: Direct Purchase Link & Scrap */}
                    <div className="flex items-center gap-2 mt-1">
                      <a
                        href={activePin.buyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => audio.playAcornSound()}
                        className="flex-1 py-1.5 bg-[#ff7e36] hover:bg-[#ea580c] text-white text-center rounded-xs font-bold text-xs shadow-sm transition-colors cursor-pointer"
                      >
                        구매하러 가기 ↗
                      </a>
                      <button
                        onClick={() => {
                          if (onScrapPin) onScrapPin(activePin);
                          audio.playAcornSound();
                          setScrapNotice(`'${activePin.itemName}' 아이템을 찜 보관함에 담았습니다.`);
                        }}
                        className="px-3 py-1.5 bg-white border border-[#ff7e36] text-[#ff7e36] hover:bg-orange-50 text-xs font-bold rounded-xs cursor-pointer"
                      >
                        ♥ 찜
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 border border-dashed border-gray-300 text-center text-xs text-gray-500">
                    사진 속 번호 핀을 클릭해주세요.
                  </div>
                )}

                {/* All Products in this photo */}
                <div className="flex-1 flex flex-col gap-1.5">
                  <div className="text-xs font-bold text-gray-700 pb-1 border-b border-[#e2e8f0]">
                    이 사진에 포함된 전체 상품 ({selectedItem.pins.length}개)
                  </div>
                  <div className="flex flex-col gap-1.5 max-h-[240px] overflow-y-auto pr-1">
                    {selectedItem.pins.map((pin, i) => (
                      <div
                        key={pin.id}
                        onClick={() => {
                          setActivePin(pin);
                          audio.playPinSound();
                        }}
                        className={`p-2 border rounded-xs cursor-pointer transition-colors flex items-center justify-between text-xs ${
                          activePin?.id === pin.id
                            ? 'bg-[#fff7ed] border-[#ff7e36]'
                            : 'bg-white border-[#e2e8f0] hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="w-6 h-6 rounded-full bg-gray-700 text-white text-xs flex items-center justify-center font-bold shrink-0">
                            {i + 1}
                          </span>
                          <div className="truncate">
                            <div className="font-semibold text-gray-800 truncate">{pin.itemName}</div>
                            <div className="text-xs text-gray-500">{pin.brand}</div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-[#e53e3e]">₩{pin.price.toLocaleString()}</div>
                          <a
                            href={pin.buyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs text-blue-600 underline hover:text-blue-800"
                          >
                            링크 ↗
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-[#f1f5f9] px-3 py-2 border-t border-[#cbd5e1] flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onToggleLike(selectedItem.id)}
                  className="text-red-500 font-bold hover:underline cursor-pointer"
                >
                  ♥ 좋아요 ({selectedItem.likesCount})
                </button>
                <button
                  onClick={() => onToggleScrap(selectedItem.id)}
                  className="text-[#ff7e36] font-bold hover:underline cursor-pointer"
                >
                  {selectedItem.isScrapped ? '★ 스크랩 완료' : '☆ 내 미니홈피로 스크랩'}
                </button>
              </div>
              <button
                onClick={() => {
                  setSelectedItem(null);
                  setViewMode('2d');
                }}
                className="px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xs font-bold cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. UPLOAD NEW PHOTO & DROP INTERACTIVE SHOPPING PINS MODAL */}
      {/* ======================================================== */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 backdrop-blur-xs">
          <div className="bg-white border-2 border-[#555] rounded-xs shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden">
            {/* Title Bar */}
            <div className="bg-[#2b6cb0] text-white px-3 py-1.5 flex items-center justify-between text-xs font-bold">
              <span>[취향 사진 등록 및 상품 핀 지정]</span>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="hover:bg-black/20 px-2 py-0.5 rounded cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-[#fafafa]">
              {uploadError && (
                <div className="px-3 py-2 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xs">
                  {uploadError}
                </div>
              )}

              {/* Photo Basic Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-3 border border-[#cbd5e1] rounded-xs">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">사진 제목</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="예: 2000년대 Y2K 플랫레이 코디"
                    className="w-full text-xs p-1.5 border border-gray-300 rounded-xs focus:border-[#2b6cb0] outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">카테고리</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as 'fashion' | 'furniture' | 'room')}
                    className="w-full text-xs p-1.5 border border-gray-300 rounded-xs bg-white outline-none"
                  >
                    <option value="fashion">Y2K 패션 / 의류 코디</option>
                    <option value="furniture">앤틱 가구 / 인테리어 소품</option>
                    <option value="room">옛날 방 / 룸투어</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    사진 이미지 URL 또는 옛날 감성 샘플 불러오기
                  </label>
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="/assets/aistudio/... 또는 https://images.unsplash.com/..."
                    className="w-full text-xs p-1.5 border border-gray-300 rounded-xs focus:border-[#2b6cb0] outline-none"
                  />
                  {/* Sample image quick fillers */}
                  <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                    <span className="text-gray-600 font-bold">옛날 감성 샘플:</span>
                    <button
                      type="button"
                      onClick={() => {
                        setNewImageUrl(withBaseUrl('/assets/aistudio/image_23635061.png'));
                        setNewTitle('Y2K 핑크&라임 벨루어 플랫레이');
                        setNewCategory('fashion');
                      }}
                      className="text-pink-600 underline font-bold hover:text-pink-800 cursor-pointer"
                    >
                      [2000s 핑크&라임 플랫레이]
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewImageUrl(withBaseUrl('/assets/aistudio/image_1c869a35.png'));
                        setNewTitle('아베크롬비 핑크 스트라이프 헨리넥');
                        setNewCategory('fashion');
                      }}
                      className="text-pink-600 underline hover:text-pink-800 cursor-pointer"
                    >
                      [아베크롬비 핑크 헨리넥]
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewImageUrl(withBaseUrl('/assets/aistudio/image_90a99465.png'));
                        setNewTitle('NYN 그레이 카라 캡소매 티');
                        setNewCategory('fashion');
                      }}
                      className="text-pink-600 underline hover:text-pink-800 cursor-pointer"
                    >
                      [NYN 그레이 폴로]
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewImageUrl(withBaseUrl('/assets/aistudio/image_a82553a5.png'));
                        setNewTitle('오션 퍼시픽 파스텔 체크 셔츠');
                        setNewCategory('fashion');
                      }}
                      className="text-pink-600 underline hover:text-pink-800 cursor-pointer"
                    >
                      [Op 파스텔 체크 셔츠]
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewImageUrl(withBaseUrl('/assets/aistudio/image_6e0e768c.png'));
                        setNewTitle('핫핑크 도트 오프숄더 7부 티');
                        setNewCategory('fashion');
                      }}
                      className="text-pink-600 underline hover:text-pink-800 cursor-pointer"
                    >
                      [핫핑크 도트 오프숄더]
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewImageUrl('https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80');
                        setNewTitle('90s CRT 모니터 옛날 컴퓨터방');
                        setNewCategory('room');
                      }}
                      className="text-blue-600 underline hover:text-blue-800 cursor-pointer"
                    >
                      [90s 브라운관 CRT 서재 방]
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewImageUrl('https://images.unsplash.com/photo-1540518614846-7ede433c4ef5?auto=format&fit=crop&w=1000&q=80');
                        setNewTitle('00년대 꽃무늬 레이스 패브릭 소파');
                        setNewCategory('furniture');
                      }}
                      className="text-blue-600 underline hover:text-blue-800 cursor-pointer"
                    >
                      [00s 꽃무늬 패브릭 소파]
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewImageUrl('https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80');
                        setNewTitle('2000s 얼짱 본더치 & 카고 팬츠 코디');
                        setNewCategory('fashion');
                      }}
                      className="text-blue-600 underline hover:text-blue-800 cursor-pointer"
                    >
                      [00s 얼짱 본더치&카고 코디]
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-gray-700 block mb-1">설명 및 코멘트</label>
                  <textarea
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="이 사진의 옛날 감성 포인트나 팁을 적어주세요."
                    rows={2}
                    className="w-full text-xs p-1.5 border border-gray-300 rounded-xs outline-none"
                  />
                </div>
              </div>

              {/* Pin Dropping Interactive Canvas */}
              {newImageUrl && (
                <div className="bg-white p-3 border border-[#cbd5e1] rounded-xs flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#ff7e36]">
                      📍 사진 위 원하는 물건을 클릭해서 구매 핀(Hotspot)을 꽂아보세요!
                    </span>
                    <span className="text-xs text-gray-600">등록된 핀: {draftPins.length}개</span>
                  </div>

                  <div
                    onClick={handleImageCanvasClick}
                    className="relative border-2 border-dashed border-[#ff7e36] bg-gray-100 overflow-hidden cursor-crosshair select-none max-h-[360px]"
                  >
                    <img
                      src={withBaseUrl(newImageUrl)}
                      alt="미리보기"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto max-h-[360px] object-contain block mx-auto pointer-events-none"
                    />

                    {/* Already dropped draft pins */}
                    {draftPins.map((p, idx) => (
                      <div
                        key={p.id}
                        className="absolute w-6 h-6 rounded-full bg-[#ff7e36] text-white border-2 border-white flex items-center justify-center text-xs font-bold shadow-md"
                        style={{
                          left: `${p.xPercent}%`,
                          top: `${p.yPercent}%`,
                          transform: 'translate(-50%, -50%)'
                        }}
                      >
                        {idx + 1}
                      </div>
                    ))}

                    {/* Pending pin being placed */}
                    {pinDraftPos && (
                      <div
                        className="absolute w-7 h-7 rounded-full bg-red-600 text-white border-2 border-white flex items-center justify-center text-xs font-bold shadow-lg animate-bounce"
                        style={{
                          left: `${pinDraftPos.x}%`,
                          top: `${pinDraftPos.y}%`,
                          transform: 'translate(-50%, -50%)'
                        }}
                      >
                        +
                      </div>
                    )}
                  </div>

                  {/* Pin Information Form when Pin is clicked on image */}
                  {pinDraftPos && (
                    <div className="mt-2 p-3 bg-[#fff7ed] border border-[#ffedd5] rounded-xs flex flex-col gap-2">
                      <div className="text-xs font-bold text-[#c2410c] flex items-center justify-between">
                        <span>새 상품 핀 정보 입력 (좌표: {pinDraftPos.x}%, {pinDraftPos.y}%)</span>
                        <button
                          type="button"
                          onClick={() => setPinDraftPos(null)}
                          className="text-gray-500 hover:text-black cursor-pointer text-xs"
                        >
                          취소 ✕
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div>
                          <label className="text-xs text-gray-700 block mb-0.5">상품명 *</label>
                          <input
                            type="text"
                            value={pinName}
                            onChange={(e) => setPinName(e.target.value)}
                            placeholder="예: 베이비핑크 레이스 캡소매 티"
                            className="w-full p-1 border border-gray-300 rounded-xs bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-700 block mb-0.5">브랜드 / 쇼핑몰</label>
                          <input
                            type="text"
                            value={pinBrand}
                            onChange={(e) => setPinBrand(e.target.value)}
                            placeholder="예: 쥬시 꾸뛰르, 무신사"
                            className="w-full p-1 border border-gray-300 rounded-xs bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-700 block mb-0.5">가격 (원)</label>
                          <input
                            type="number"
                            value={pinPrice}
                            onChange={(e) => setPinPrice(Number(e.target.value))}
                            className="w-full p-1 border border-gray-300 rounded-xs bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-700 block mb-0.5">구매 링크 (URL) *</label>
                          <input
                            type="text"
                            value={pinUrl}
                            onChange={(e) => setPinUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full p-1 border border-gray-300 rounded-xs bg-white"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleSavePin}
                        className="mt-1 py-1 px-3 bg-[#ff7e36] text-white text-xs font-bold rounded-xs hover:bg-[#ea580c] self-end cursor-pointer"
                      >
                        이 위치에 핀 꽂기 ✓
                      </button>
                    </div>
                  )}

                  {/* List of draft pins */}
                  {draftPins.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1.5 text-xs">
                      {draftPins.map((dp, i) => (
                        <div
                          key={dp.id}
                          className="bg-gray-100 border border-gray-300 px-2 py-0.5 rounded flex items-center gap-1.5"
                        >
                          <span className="font-bold text-[#ff7e36]">{i + 1}.</span>
                          <span>{dp.itemName} (₩{dp.price.toLocaleString()})</span>
                          <button
                            type="button"
                            onClick={() => setDraftPins(draftPins.filter((p) => p.id !== dp.id))}
                            className="text-red-500 hover:text-red-700 ml-1 font-bold cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="bg-[#f1f5f9] px-4 py-2 border-t border-[#cbd5e1] flex items-center justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xs font-bold cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handlePublishPhoto}
                className="px-4 py-1.5 bg-[#2b6cb0] hover:bg-[#2c5282] text-white rounded-xs font-bold shadow-sm cursor-pointer"
              >
                미니홈피에 사진 발행하기 (도토리 0개)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
