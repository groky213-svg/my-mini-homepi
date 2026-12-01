import React, { useState } from 'react';
import { PinItem, TasteItem } from '../types';
import { audio } from '../utils/audio';

interface WishlistScrapProps {
  tasteItems: TasteItem[];
  scrappedPins: PinItem[];
  onRemoveScrappedPin: (pinId: string) => void;
  onRemoveScrappedPhoto: (photoId: string) => void;
  onViewPhoto: (photo: TasteItem) => void;
}

export const WishlistScrap: React.FC<WishlistScrapProps> = ({
  tasteItems,
  scrappedPins,
  onRemoveScrappedPin,
  onRemoveScrappedPhoto,
  onViewPhoto
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'pins' | 'photos' | 'moodboard'>('pins');

  const scrappedPhotos = tasteItems.filter((i) => i.isScrapped);

  // Extract all pins from scrapped photos + individually scrapped pins
  const allSavedPins: PinItem[] = [...scrappedPins];
  scrappedPhotos.forEach((photo) => {
    photo.pins.forEach((p) => {
      if (!allSavedPins.some((sp) => sp.id === p.id)) {
        allSavedPins.push(p);
      }
    });
  });

  const totalPrice = allSavedPins.reduce((acc, curr) => acc + (curr.price || 0), 0);

  return (
    <div className="w-full flex flex-col gap-3 font-pixel">
      {/* Subtab Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-[#f4f7fa] border border-[#cbd5e1] rounded-xs text-xs">
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              setActiveSubTab('pins');
              audio.playClickSound();
            }}
            className={`px-3 py-1 rounded-xs transition-colors cursor-pointer ${
              activeSubTab === 'pins'
                ? 'bg-[#ff7e36] text-white font-bold'
                : 'bg-white border border-[#ccc] text-[#555] hover:bg-gray-100'
            }`}
          >
            🏷️ 찜한 쇼핑 아이템 ({allSavedPins.length})
          </button>
          <button
            onClick={() => {
              setActiveSubTab('photos');
              audio.playClickSound();
            }}
            className={`px-3 py-1 rounded-xs transition-colors cursor-pointer ${
              activeSubTab === 'photos'
                ? 'bg-[#ff7e36] text-white font-bold'
                : 'bg-white border border-[#ccc] text-[#555] hover:bg-gray-100'
            }`}
          >
            📸 스크랩한 취향 사진 ({scrappedPhotos.length})
          </button>
          <button
            onClick={() => {
              setActiveSubTab('moodboard');
              audio.playClickSound();
            }}
            className={`px-3 py-1 rounded-xs transition-colors cursor-pointer ${
              activeSubTab === 'moodboard'
                ? 'bg-[#2b6cb0] text-white font-bold'
                : 'bg-white border border-[#ccc] text-[#2b6cb0] hover:bg-blue-50'
            }`}
          >
            🎨 나만의 취향 무드보드 콜라주
          </button>
        </div>

        {/* Total Price Widget */}
        <div className="text-right text-xs">
          <span className="text-gray-500">위시리스트 총 합계: </span>
          <span className="font-bold text-[#e53e3e]">₩ {totalPrice.toLocaleString()} 원</span>
        </div>
      </div>

      {/* 1. Saved Pins Tab */}
      {activeSubTab === 'pins' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {allSavedPins.map((pin) => (
            <div
              key={pin.id}
              className="bg-white border-2 border-[#e2e8f0] p-2.5 rounded-xs flex flex-col justify-between shadow-xs hover:border-[#ff7e36] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span className="bg-orange-50 text-[#ff7e36] px-1.5 py-0.5 rounded border border-orange-200">
                    {pin.category === 'fashion' ? '의류' : pin.category === 'furniture' ? '가구' : '소품'}
                  </span>
                  <span>{pin.brand}</span>
                </div>
                <h4 className="text-xs font-bold text-gray-800 line-clamp-2 leading-tight">{pin.itemName}</h4>
                <div className="text-sm font-bold text-[#e53e3e] mt-1.5">₩ {pin.price.toLocaleString()} 원</div>
                {pin.note && <p className="text-xs text-gray-500 mt-1 line-clamp-1 italic">"{pin.note}"</p>}
              </div>

              <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-dashed border-gray-200">
                <a
                  href={pin.buyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => audio.playAcornSound()}
                  className="flex-1 py-1 bg-[#ff7e36] hover:bg-[#ea580c] text-white text-center text-xs font-bold rounded-xs cursor-pointer shadow-2xs"
                >
                  구매하러 가기 ↗
                </a>
                <button
                  onClick={() => {
                    onRemoveScrappedPin(pin.id);
                    audio.playClickSound();
                  }}
                  className="px-2 py-1 text-gray-400 hover:text-red-500 text-xs border border-gray-200 rounded-xs cursor-pointer"
                  title="삭제"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}

          {allSavedPins.length === 0 && (
            <div className="col-span-full p-8 text-center bg-white border border-dashed border-gray-300 text-gray-400 text-xs">
              아직 찜한 쇼핑 아이템이 없습니다. 사진첩에서 상품 핀을 누르고 [♥ 찜]을 눌러보세요!
            </div>
          )}
        </div>
      )}

      {/* 2. Scrapped Photos Tab */}
      {activeSubTab === 'photos' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {scrappedPhotos.map((photo) => (
            <div
              key={photo.id}
              className="bg-white border border-gray-300 p-2 rounded-xs flex flex-col gap-1.5 shadow-xs"
            >
              <div
                onClick={() => onViewPhoto(photo)}
                className="relative aspect-[4/3] bg-gray-100 overflow-hidden cursor-pointer group"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute top-2 left-2 bg-black/75 text-white text-xs px-2 py-0.5 rounded">
                  핀 {photo.pins.length}개
                </div>
              </div>

              <div className="flex items-center justify-between text-xs mt-1 gap-2">
                <span className="font-bold text-gray-800 truncate">{photo.title}</span>
                <button
                  onClick={() => {
                    onRemoveScrappedPhoto(photo.id);
                    audio.playClickSound();
                  }}
                  className="text-gray-500 hover:text-red-500 text-xs shrink-0 cursor-pointer"
                >
                  스크랩 해제
                </button>
              </div>
            </div>
          ))}

          {scrappedPhotos.length === 0 && (
            <div className="col-span-full p-8 text-center bg-white border border-dashed border-gray-300 text-gray-400 text-xs">
              스크랩한 사진이 없습니다.
            </div>
          )}
        </div>
      )}

      {/* 3. Retro Moodboard Collage Canvas */}
      {activeSubTab === 'moodboard' && (
        <div className="bg-[#fcf8f2] border-2 border-[#d5c6b4] p-4 rounded-xs shadow-inner min-h-[380px] relative overflow-hidden">
          {/* Scotch Tape Graphic at Top */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-5 bg-white/40 border-l border-r border-dashed border-gray-300 rotate-1 shadow-xs pointer-events-none" />

          <div className="text-center pb-3 border-b border-dashed border-[#d5c6b4] mb-4">
            <h3 className="text-sm font-bold text-amber-900">✧ MY TASTE MOODBOARD COLLAGE ✧</h3>
            <p className="text-xs text-amber-700 mt-0.5">
              내가 모은 옷들과 가구, 룸 사진을 조합하여 완성하는 나만의 감성 취향 판
            </p>
          </div>

          <div className="flex flex-wrap gap-4 items-start justify-center">
            {scrappedPhotos.map((photo, i) => {
              const rotation = (i % 2 === 0 ? 1 : -1) * ((i * 3) % 4);
              return (
                <div
                  key={photo.id}
                  style={{ transform: `rotate(${rotation}deg)` }}
                  className="bg-white p-2.5 shadow-md border border-gray-200 max-w-[210px] transition-transform hover:scale-105 hover:z-20 cursor-pointer"
                  onClick={() => onViewPhoto(photo)}
                >
                  {/* Pin tack dot */}
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 mx-auto -mt-4 mb-1 shadow-sm border border-white" />
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-28 object-cover border border-gray-100"
                  />
                  <div className="mt-1.5 text-xs font-bold text-gray-800 truncate">{photo.title}</div>
                  <div className="text-xs text-[#ff7e36] truncate">{photo.moodTags.join(' ')}</div>
                </div>
              );
            })}

            {allSavedPins.map((pin) => (
              <div
                key={pin.id}
                className="bg-[#fef9c3] p-2 shadow border border-amber-200 max-w-[180px] text-xs rotate-[-1deg] hover:rotate-0 transition-transform"
              >
                <div className="w-8 h-2 bg-amber-300/60 mx-auto -mt-3 mb-1" />
                <div className="text-xs text-amber-700 font-bold uppercase">{pin.brand}</div>
                <div className="font-semibold text-gray-800 text-xs leading-tight mt-0.5">{pin.itemName}</div>
                <div className="text-xs font-bold text-red-600 mt-1">₩{pin.price.toLocaleString()}</div>
                <a
                  href={pin.buyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.stopPropagation();
                    audio.playAcornSound();
                  }}
                  className="mt-1.5 block text-xs text-blue-600 underline font-bold"
                >
                  구매링크 ↗
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
