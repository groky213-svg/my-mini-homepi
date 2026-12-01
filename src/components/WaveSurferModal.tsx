import React, { useEffect } from 'react';

interface WaveSurferModalProps {
  isOpen: boolean;
  targetHompyName: string;
  onComplete: () => void;
}

export const WaveSurferModal: React.FC<WaveSurferModalProps> = ({
  isOpen,
  targetHompyName,
  onComplete
}) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onComplete();
      }, 1400);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onComplete]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-xs font-pixel">
      <div className="bg-white border-4 border-[#3182ce] p-6 rounded-sm shadow-2xl max-w-sm w-full text-center flex flex-col items-center gap-3 animate-bounce">
        <div className="text-4xl">🌊🏄‍♂️</div>
        <div className="text-base font-bold text-[#2b6cb0]">파도타기 이동 중...</div>
        <div className="w-full bg-blue-100 h-3 rounded-full overflow-hidden border border-blue-300">
          <div className="bg-[#3182ce] h-full w-full animate-pulse" />
        </div>
        <p className="text-xs text-gray-600">
          <span className="font-bold text-[#ff7e36]">{targetHompyName}</span> 님의 미니홈피로 파도를 타고 날아갑니다!
        </p>
      </div>
    </div>
  );
};
