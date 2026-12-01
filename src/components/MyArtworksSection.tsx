import React, { useRef, useState } from 'react';
import { MyArtworkItem } from '../types';
import { audio } from '../utils/audio';

interface MyArtworksSectionProps {
  artworks: MyArtworkItem[];
  onUpdateArtwork: (id: string, patch: Partial<MyArtworkItem>) => void;
  onResetArtworks: () => void;
}

export const MyArtworksSection: React.FC<MyArtworksSectionProps> = ({
  artworks,
  onUpdateArtwork,
  onResetArtworks
}) => {
  const [zoomedArtwork, setZoomedArtwork] = useState<MyArtworkItem | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editSource, setEditSource] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  const handleFileChange = (artworkId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showNotice('이미지 파일(PNG, JPG, WebP 등)만 업로드할 수 있습니다.');
      e.target.value = '';
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      showNotice('4MB 이하의 이미지 파일을 선택해 주세요.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateArtwork(artworkId, {
          imageUrl: reader.result,
          sourceNote: '직접 제작 · 업로드 이미지',
          isCustomUploaded: true
        });
        setFailedImages((prev) => ({ ...prev, [artworkId]: false }));
        audio.playAcornSound();
        showNotice('내가 만든 이미지로 교체되어 브라우저에 저장되었습니다.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const startEdit = (art: MyArtworkItem) => {
    audio.playClickSound();
    setEditingId(art.id);
    setEditTitle(art.title);
    setEditDesc(art.description);
    setEditSource(art.sourceNote);
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim()) return;
    onUpdateArtwork(id, {
      title: editTitle.trim(),
      description: editDesc.trim() || '직접 제작한 취향 아트워크입니다.',
      sourceNote: editSource.trim() || '직접 제작 이미지'
    });
    setEditingId(null);
    audio.playAcornSound();
    showNotice('작품 정보가 저장되었습니다.');
  };

  const hasCustom = artworks.some((a) => a.isCustomUploaded);

  return (
    <div className="w-full flex flex-col gap-3 font-pixel text-xs">
      {/* Intro & Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-[#fff7f9] border border-[#f4b6c8] rounded-xs">
        <p className="text-xs text-gray-700 leading-relaxed">
          내가 만든 이미지 <b>3점</b>을 전시하는 공간입니다. 각 작품의 <b>[이미지 교체]</b> 버튼으로 내 기기의 이미지를 바로 올릴 수 있습니다.
        </p>
        {hasCustom && (
          <button
            type="button"
            onClick={() => {
              audio.playClickSound();
              onResetArtworks();
              showNotice('기본 전시 이미지 3점으로 복원되었습니다.');
            }}
            className="px-2.5 py-1.5 bg-white hover:bg-pink-50 border border-[#f497b8] text-[#b83260] font-bold rounded-xs cursor-pointer text-xs whitespace-nowrap"
          >
            기본 3점 복원
          </button>
        )}
      </div>

      {/* Inline Status Notice */}
      {statusNotice && (
        <div className="px-3 py-2 bg-[#fff7ed] border border-[#ffcca8] text-[#9a3412] text-xs font-bold rounded-xs">
          {statusNotice}
        </div>
      )}

      {/* 3-Column Creator Works Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {artworks.map((art) => {
          const isEditing = editingId === art.id;
          const isFailed = failedImages[art.id];

          return (
            <article
              key={art.id}
              className="bg-white border-2 border-[#cbd5e1] hover:border-[#ff7e36] transition-colors rounded-xs p-2.5 flex flex-col justify-between gap-2.5"
            >
              <div>
                {/* Editorial Index & Source Line (Unboxed clean metadata) */}
                <div className="flex items-center justify-between gap-2 text-xs text-gray-500 pb-1.5 mb-2 border-b border-dotted border-gray-300">
                  <span className="font-bold text-[#ff7e36]">작품 {art.indexLabel}</span>
                  <span className="truncate text-right text-gray-500">{art.sourceNote}</span>
                </div>

                {/* Image Frame with Fallback */}
                <div
                  onClick={() => {
                    audio.playClickSound();
                    setZoomedArtwork(art);
                  }}
                  className="relative w-full aspect-[4/3] bg-[#fff5ee] border border-[#94a3b8] overflow-hidden cursor-pointer group"
                >
                  {isFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-gradient-to-br from-[#ffeef4] to-[#fff5ee]">
                      <span className="text-sm font-bold text-[#b83260]">작품 {art.indexLabel}</span>
                      <span className="text-xs text-gray-600 mt-1">{art.title}</span>
                    </div>
                  ) : (
                    <img
                      src={art.imageUrl}
                      alt={art.title}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [art.id]: true }))}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-right">
                    <span className="text-xs text-white font-bold">크게 보기 ↗</span>
                  </div>
                </div>

                {/* Title & Description or Inline Editor */}
                {isEditing ? (
                  <div className="mt-2.5 flex flex-col gap-1.5">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="작품 제목"
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-xs text-xs bg-white outline-none focus:border-[#ff7e36]"
                    />
                    <input
                      type="text"
                      value={editSource}
                      onChange={(e) => setEditSource(e.target.value)}
                      placeholder="출처/제작 표기 (예: 직접 촬영)"
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-xs text-xs bg-white outline-none focus:border-[#ff7e36]"
                    />
                    <textarea
                      rows={2}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      placeholder="작품 설명"
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-xs text-xs bg-white outline-none focus:border-[#ff7e36]"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xs text-xs cursor-pointer"
                      >
                        취소
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(art.id)}
                        className="px-2.5 py-1 bg-[#ff7e36] hover:bg-[#ea580c] text-white font-bold rounded-xs text-xs cursor-pointer"
                      >
                        저장
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2.5 flex flex-col gap-1">
                    <h4 className="text-sm font-bold text-gray-900 leading-snug">{art.title}</h4>
                    <div className="text-xs text-[#2b6cb0]">{art.medium}</div>
                    <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">{art.description}</p>
                  </div>
                )}
              </div>

              {/* Hidden File Input + Action Buttons */}
              <div className="pt-2 border-t border-dashed border-[#e2e8f0] flex items-center gap-1.5">
                <input
                  ref={(el) => {
                    fileInputRefs.current[art.id] = el;
                  }}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(art.id, e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => {
                    audio.playClickSound();
                    fileInputRefs.current[art.id]?.click();
                  }}
                  className="flex-1 py-1.5 px-2 bg-[#fff5ee] hover:bg-[#ffedd5] border border-[#ffcca8] text-[#c2410c] font-bold rounded-xs text-xs cursor-pointer transition-colors whitespace-nowrap"
                >
                  이미지 교체
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(art)}
                  className="py-1.5 px-2.5 bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 rounded-xs text-xs cursor-pointer whitespace-nowrap"
                >
                  설명 수정
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {zoomedArtwork && (
        <div
          onClick={() => setZoomedArtwork(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border-2 border-[#555] rounded-xs shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col"
          >
            <div className="bg-gradient-to-r from-[#ff8838] to-[#f97316] text-white px-3.5 py-2 flex items-center justify-between text-xs font-bold">
              <span>
                작품 {zoomedArtwork.indexLabel} · {zoomedArtwork.title}
              </span>
              <button
                type="button"
                onClick={() => setZoomedArtwork(null)}
                className="px-2 py-0.5 hover:bg-black/20 rounded cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-4 bg-[#fcfcfc] flex flex-col gap-3">
              <div className="border border-gray-300 bg-[#fff5ee] overflow-hidden">
                <img
                  src={zoomedArtwork.imageUrl}
                  alt={zoomedArtwork.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[60vh] object-contain mx-auto block"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 border-b border-dotted border-gray-300 pb-2">
                <span>{zoomedArtwork.medium}</span>
                <span>출처: {zoomedArtwork.sourceNote}</span>
              </div>
              <p className="text-xs text-gray-700 leading-relaxed">{zoomedArtwork.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
