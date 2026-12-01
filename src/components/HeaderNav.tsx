import React, { useState } from 'react';
import { BgmTrack } from '../types';
import { audio } from '../utils/audio';

interface HeaderNavProps {
  hompyTitle: string;
  urlPath: string;
  activeTrack: BgmTrack;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  todayTasteCount: number;
  totalTasteCount: number;
  userAcorns: number;
  onOpenAcornModal: () => void;
  onJumpToCredits?: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  hompyTitle,
  urlPath,
  activeTrack,
  isPlaying,
  onTogglePlay,
  onNextTrack,
  todayTasteCount,
  totalTasteCount,
  userAcorns,
  onOpenAcornModal,
  onJumpToCredits
}) => {
  const [isBookmarked, setIsBookmarked] = useState(false);

  return (
    <div className="w-full flex flex-col font-pixel text-xs text-[#333] border-b border-[#cbd5e1] pb-2.5 mb-3">
      {/* Top Banner Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#e2e8f0]">
        {/* Title & Fan-Made Unofficial Notice */}
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-base sm:text-lg font-bold text-[#1a365d] tracking-tight">{hompyTitle}</h1>
          <button
            type="button"
            onClick={() => {
              audio.playClickSound();
              onJumpToCredits?.();
            }}
            className="text-xs font-bold text-[#be185d] bg-[#fff0f5] border border-[#f497b8] px-2 py-0.5 rounded-xs hover:bg-[#ffe4ec] cursor-pointer whitespace-nowrap"
            title="하단 Credits 및 팬 메이드 안내로 이동"
          >
            팬 메이드 · 싸이월드 공식 아님
          </button>
        </div>

        {/* Acorn Balance & URL Bar */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* Acorn Balance Button */}
          <button
            type="button"
            onClick={() => {
              audio.playAcornSound();
              onOpenAcornModal();
            }}
            className="flex items-center gap-1.5 bg-[#fff7ed] hover:bg-[#ffedd5] border border-[#ffcca8] px-2.5 py-1 rounded-sm text-[#b45309] font-bold cursor-pointer transition-colors shadow-2xs whitespace-nowrap"
            title="도토리 충전소 및 선물 내역"
          >
            <span className="text-sm">🌰</span>
            <span>내 도토리: <b className="text-[#ea580c]">{userAcorns}</b>개</span>
            <span className="text-xs text-[#2563eb] font-semibold underline">[충전/선물]</span>
          </button>

          {/* Fan-made URL & Bookmark */}
          <div className="hidden sm:flex items-center gap-2 text-gray-500 text-xs">
            <span className="font-mono text-gray-400">{urlPath}</span>
            <button
              type="button"
              onClick={() => {
                audio.playAcornSound();
                setIsBookmarked((prev) => !prev);
              }}
              className="text-[#e53e3e] hover:underline cursor-pointer flex items-center gap-0.5 whitespace-nowrap"
            >
              <span>{isBookmarked ? '★' : '☆'}</span>
              <span>{isBookmarked ? '즐겨찾기됨' : '즐겨찾기'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Second Row: Updated News & BGM Player Strip */}
      <div className="mt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 bg-[#f8fafc] p-2 border border-[#e2e8f0] rounded-xs">
        {/* Updated News Counts */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-gray-600">
          <span className="font-bold text-[#ff7e36]">Updated News:</span>
          <span>
            사진첩 <b className="text-blue-600">{todayTasteCount}/{totalTasteCount}</b>
          </span>
          <span className="text-gray-300">|</span>
          <span>
            BGM <b className="text-emerald-600">{isPlaying ? '재생중' : '대기'}</b>
          </span>
          <span className="text-gray-300">|</span>
          <span>
            내 작품 <b className="text-[#be185d]">3점 전시</b>
          </span>
        </div>

        {/* Mini BGM Player Marquee */}
        <div className="flex items-center gap-2 bg-white border border-[#cbd5e1] px-2.5 py-1 rounded-xs w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs text-[#ff7e36]">♫</span>
            <span className="text-xs text-gray-500 font-bold">BGM</span>
          </div>

          {/* Marquee title */}
          <div className="flex-1 sm:w-40 overflow-hidden whitespace-nowrap text-xs font-semibold text-gray-800">
            <div className={`inline-block ${isPlaying ? 'animate-marquee' : ''}`}>
              {activeTrack.title} - {activeTrack.artist}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1 text-xs shrink-0">
            <button
              type="button"
              onClick={() => {
                onTogglePlay();
                audio.playClickSound();
              }}
              className="w-7 h-7 flex items-center justify-center bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded cursor-pointer"
              title={isPlaying ? '일시정지' : '재생'}
            >
              {isPlaying ? '❚❚' : '▶'}
            </button>
            <button
              type="button"
              onClick={() => {
                onNextTrack();
                audio.playClickSound();
              }}
              className="w-7 h-7 flex items-center justify-center bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded cursor-pointer"
              title="다음 곡"
            >
              ⏭
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
