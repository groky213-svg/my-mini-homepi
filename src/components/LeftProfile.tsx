import React, { useState } from 'react';
import { UserHompy } from '../types';
import { isFictionalAuthor } from '../data/defaultData';
import { audio } from '../utils/audio';

interface LeftProfileProps {
  currentHompy: UserHompy;
  isOwner: boolean;
  onUpdateBio?: (newBio: string) => void;
  onUpdateMood?: (emoji: string, text: string) => void;
  onSurfing: () => void;
  onSelectNeighbor: (hompyId: string) => void;
  neighborList: Array<{ id: string; name: string; title: string; isFictional?: boolean }>;
  userAcorns?: number;
  onOpenAcornModal?: () => void;
}

export const LeftProfile: React.FC<LeftProfileProps> = ({
  currentHompy,
  isOwner,
  onUpdateBio,
  onUpdateMood,
  onSurfing,
  onSelectNeighbor,
  neighborList,
  userAcorns,
  onOpenAcornModal
}) => {
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioInput, setBioInput] = useState(currentHompy.introBio);

  const isCurrentFictional = !isOwner && isFictionalAuthor(currentHompy.ownerName, currentHompy.id, currentHompy.isFictional);

  const moodPresets = [
    { emoji: '🍒', text: '즐거움' },
    { emoji: '🛍️', text: '쇼핑중' },
    { emoji: '🎧', text: '감성폭발' },
    { emoji: '☕', text: '여유로움' },
    { emoji: '🔥', text: '열공' },
    { emoji: '💧', text: '우울/슬픔' }
  ];

  const handleSaveBio = () => {
    if (onUpdateBio) onUpdateBio(bioInput);
    setIsEditingBio(false);
    audio.playAcornSound();
  };

  return (
    <div className="w-full flex flex-col font-pixel text-xs text-[#333]">
      {/* Top Visitor Counter */}
      <div className="flex items-center justify-center gap-1.5 py-1.5 px-2 border-b border-[#e2e8f0] text-xs mb-2 font-bold bg-[#fafafa] rounded-t-sm">
        <span className="text-gray-500">TODAY</span>
        <span className="text-[#e53e3e] font-mono tabular-nums">{currentHompy.todayCount.toLocaleString()}</span>
        <span className="text-gray-300">|</span>
        <span className="text-gray-500">TOTAL</span>
        <span className="text-[#3182ce] font-mono tabular-nums">{currentHompy.totalCount.toLocaleString()}</span>
      </div>

      {/* Profile Card Box */}
      <div className="border border-[#cbd5e1] p-2.5 bg-[#fcfcfc] rounded-xs flex flex-col gap-2.5 shadow-2xs">
        {/* Profile Image */}
        <div className="relative aspect-square w-full overflow-hidden border border-[#94a3b8] bg-gray-100 rounded-2xs group">
          <img
            src={currentHompy.profileImg}
            alt={currentHompy.ownerName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-0 inset-x-0 bg-black/75 text-white text-xs text-center py-1 px-1">
            {currentHompy.ownerName}
            {isCurrentFictional && <span className="ml-1 text-[#ffd7be]">(가상 인물)</span>}
          </div>
        </div>

        {/* TODAY IS... Mood Selector */}
        <div className="flex items-center justify-between bg-white border border-[#cbd5e1] px-2 py-1.5 rounded-xs text-xs">
          <span className="text-[#ff7e36] font-bold">TODAY IS..</span>
          {isOwner ? (
            <select
              value={`${currentHompy.moodEmoji} ${currentHompy.moodText}`}
              onChange={(e) => {
                const found = moodPresets.find((m) => `${m.emoji} ${m.text}` === e.target.value);
                if (found && onUpdateMood) {
                  onUpdateMood(found.emoji, found.text);
                  audio.playPinSound();
                }
              }}
              className="bg-transparent text-xs font-bold text-gray-700 outline-none cursor-pointer"
            >
              {moodPresets.map((m) => (
                <option key={m.text} value={`${m.emoji} ${m.text}`}>
                  {m.emoji} {m.text}
                </option>
              ))}
            </select>
          ) : (
            <span className="font-bold text-gray-700">
              {currentHompy.moodEmoji} {currentHompy.moodText}
            </span>
          )}
        </div>

        {/* Bio / Status Message */}
        <div className="min-h-[76px] bg-white border border-[#e2e8f0] p-2.5 rounded-xs text-xs leading-relaxed text-gray-700 flex flex-col justify-between">
          {isEditingBio ? (
            <div className="flex flex-col gap-1.5">
              <textarea
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                rows={3}
                className="w-full p-1.5 border border-gray-300 text-xs rounded-xs outline-none"
              />
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsEditingBio(false)}
                  className="px-2 py-1 bg-gray-200 text-xs rounded cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleSaveBio}
                  className="px-2.5 py-1 bg-[#ff7e36] text-white text-xs rounded font-bold cursor-pointer"
                >
                  저장
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="whitespace-pre-wrap">{currentHompy.introBio}</p>
              {isOwner && (
                <button
                  type="button"
                  onClick={() => setIsEditingBio(true)}
                  className="self-end text-xs text-blue-600 hover:underline cursor-pointer mt-1"
                >
                  [수정]
                </button>
              )}
            </>
          )}
        </div>

        {/* Acorn Display on Profile */}
        <div className="flex items-center justify-between text-xs bg-[#fffbeb] border border-[#fde68a] px-2 py-1.5 rounded-xs">
          <span className="font-bold text-[#b45309] flex items-center gap-1">
            <span>🌰</span>
            <span>{isOwner ? '내 도토리' : '보유 도토리'}</span>
          </span>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-[#ea580c]">
              {(isOwner ? userAcorns : currentHompy.acorns) ?? 0}개
            </span>
            {isOwner && onOpenAcornModal && (
              <button
                type="button"
                onClick={() => {
                  audio.playAcornSound();
                  onOpenAcornModal();
                }}
                className="text-xs text-blue-600 underline cursor-pointer hover:text-blue-800"
              >
                [충전]
              </button>
            )}
          </div>
        </div>

        {/* Minilife History & Unofficial Disclaimer */}
        <div className="flex flex-col gap-1 text-xs text-gray-500 pt-1.5 border-t border-dashed border-gray-300">
          <div className="flex items-center justify-between">
            <span className="font-bold text-gray-600">FAN-MADE</span>
            <span className="text-gray-500">♥ 7,890</span>
          </div>
          <div className="text-xs text-gray-500">비공식 팬 메이드 취향 홈피</div>
        </div>

        {/* Wave Surfing (파도타기) Button */}
        <button
          type="button"
          onClick={() => {
            audio.playWaveSound();
            onSurfing();
          }}
          className="w-full py-2 bg-gradient-to-r from-[#4299e1] to-[#3182ce] hover:from-[#3182ce] hover:to-[#2b6cb0] text-white rounded-xs font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
        >
          <span>랜덤 파도타기 🌊</span>
        </button>

        {/* Buddy 1-Chon Dropdown */}
        <div className="mt-1 flex flex-col gap-1">
          <span className="text-xs font-bold text-gray-600">★ 파도타기 (이웃은 가상 인물)</span>
          <select
            onChange={(e) => {
              if (e.target.value) {
                audio.playWaveSound();
                onSelectNeighbor(e.target.value);
              }
            }}
            value={currentHompy.id}
            className="w-full p-1.5 border border-gray-300 bg-white text-xs rounded-xs outline-none cursor-pointer"
          >
            {neighborList.map((n) => {
              const fictional = n.id !== 'user_me' && isFictionalAuthor(n.name, n.id, n.isFictional);
              return (
                <option key={n.id} value={n.id}>
                  {n.name}{fictional ? ' [가상 인물]' : ''}
                </option>
              );
            })}
          </select>
        </div>
      </div>
    </div>
  );
};
