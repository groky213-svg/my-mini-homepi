import React from 'react';
import { MinimiConfig, RoomConfig } from '../types';
import { MinimiAvatar } from './MinimiAvatar';
import { audio } from '../utils/audio';

interface MiniRoomCanvasProps {
  room: RoomConfig;
  minimi: MinimiConfig;
  ownerName: string;
  onEditRoom?: () => void;
  onEditMinimi?: () => void;
}

export const MiniRoomCanvas: React.FC<MiniRoomCanvasProps> = ({
  room,
  minimi,
  ownerName,
  onEditRoom,
  onEditMinimi
}) => {
  const [minimiPos, setMinimiPos] = React.useState<{ x: number; y: number }>({ x: 50, y: 55 });
  const [selectedFurniture, setSelectedFurniture] = React.useState<string | null>(null);

  const handleRoomClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    // Only walk within floor bounds (y > 45)
    if (y >= 45 && y <= 85 && x >= 15 && x <= 85) {
      setMinimiPos({ x, y });
      audio.playClickSound();
    }
  };

  // Wall background patterns
  const getWallpaperStyle = () => {
    switch (room.wallpaperPattern) {
      case 'hearts':
        return {
          backgroundColor: room.wallpaperColor || '#ffe4ea',
          backgroundImage: `radial-gradient(#ff85a1 12%, transparent 13%), radial-gradient(#ff85a1 12%, transparent 13%)`,
          backgroundSize: '16px 16px',
          backgroundPosition: '0 0, 8px 8px'
        };
      case 'stripes':
        return {
          backgroundColor: room.wallpaperColor || '#e0f2fe',
          backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 12px, rgba(56, 189, 248, 0.25) 12px, rgba(56, 189, 248, 0.25) 14px)`
        };
      case 'dots':
        return {
          backgroundColor: room.wallpaperColor || '#fef3c7',
          backgroundImage: `radial-gradient(#f59e0b 15%, transparent 16%)`,
          backgroundSize: '12px 12px'
        };
      case 'wood':
        return {
          backgroundColor: '#fef3c7',
          backgroundImage: `repeating-linear-gradient(0deg, #fef3c7, #fef3c7 16px, #fde68a 16px, #fde68a 18px)`
        };
      default:
        return { backgroundColor: room.wallpaperColor || '#fff5f7' };
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Miniroom Header Banner */}
      <div className="w-full flex items-center justify-between text-xs py-1 px-2 border-b border-[#ddd] bg-[#f8f9fa] mb-1 font-pixel text-[#555]">
        <div className="flex items-center gap-1.5">
          <span className="text-[#f9845b] font-bold">Mini Room</span>
          <span className="text-gray-400">|</span>
          <span className="text-gray-700 font-semibold">{ownerName}님의 감성 마이룸</span>
        </div>
        <div className="flex items-center gap-2">
          {onEditRoom && (
            <button
              onClick={() => {
                audio.playClickSound();
                onEditRoom();
              }}
              className="text-[#2b6cb0] hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>[룸 꾸미기]</span>
            </button>
          )}
          {onEditMinimi && (
            <button
              onClick={() => {
                audio.playClickSound();
                onEditMinimi();
              }}
              className="text-[#e53e3e] hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>[미니미 옷장]</span>
            </button>
          )}
        </div>
      </div>

      {/* Isometric Mini Room Box Container */}
      <div
        onClick={handleRoomClick}
        className="relative w-full aspect-[16/9] min-h-[260px] max-h-[380px] border-2 border-[#b0b0b0] overflow-hidden select-none cursor-crosshair bg-[#f5f5f5] shadow-inner"
        style={{
          boxShadow: 'inset 0 0 10px rgba(0,0,0,0.08)'
        }}
      >
        {/* Back Wall (Upper 52%) */}
        <div
          className="absolute top-0 left-0 right-0 h-[52%] border-b-4 border-[#e2d5c8] relative overflow-hidden"
          style={getWallpaperStyle()}
        >
          {/* Wall Molding & Shadow */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-black/5" />
          <div className="absolute bottom-0 left-0 right-0 h-3 bg-[#d5c2ad] border-t border-[#bfa286]" />

          {/* Left Wall Corner Perspective Line */}
          <div className="absolute top-0 left-[8%] bottom-0 w-[1px] bg-black/10" />
          <div className="absolute top-0 right-[8%] bottom-0 w-[1px] bg-black/10" />

          {/* Arch Windows (like the real Cyworld room) */}
          <div className="absolute top-4 right-8 w-14 h-24 border-2 border-[#8c6d46] rounded-t-full bg-gradient-to-b from-[#bae6fd] to-[#e0f2fe] overflow-hidden shadow-md">
            <div className="absolute inset-0 grid grid-cols-2 grid-rows-3 border-t border-[#8c6d46]/60">
              <div className="border-r border-b border-[#8c6d46]/60" />
              <div className="border-b border-[#8c6d46]/60" />
              <div className="border-r border-b border-[#8c6d46]/60" />
              <div className="border-b border-[#8c6d46]/60" />
              <div className="border-r border-[#8c6d46]/60" />
              <div />
            </div>
            {/* Soft Sun Ray Glow */}
            <div className="absolute -top-4 -left-4 w-20 h-20 bg-yellow-100/40 rounded-full blur-sm" />
          </div>

          {/* Hanging Wall Clock */}
          <div className="absolute top-6 left-12 w-8 h-8 rounded-full border-2 border-[#8c6d46] bg-[#fffbf0] flex items-center justify-center shadow-sm">
            <div className="w-1.5 h-1.5 bg-[#8c6d46] rounded-full" />
            <div className="absolute w-[1px] h-2 bg-[#444] -top-1" />
            <div className="absolute w-1.5 h-[1px] bg-[#444] right-2" />
          </div>
        </div>

        {/* Isometric Floor (Bottom 48%) */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[48%] overflow-hidden"
          style={{
            backgroundColor:
              room.floorType === 'check_tile'
                ? '#e2e8f0'
                : room.floorType === 'pink_carpet'
                ? '#fce7f3'
                : '#d9a86c',
            backgroundImage:
              room.floorType === 'check_tile'
                ? `repeating-conic-gradient(#cbd5e1 0% 25%, #f8fafc 0% 50%) 50% / 32px 32px`
                : room.floorType === 'pink_carpet'
                ? `radial-gradient(#f472b6 10%, transparent 12%)`
                : `repeating-linear-gradient(45deg, #c69457 0, #c69457 16px, #d9a86c 16px, #d9a86c 32px)`,
            backgroundSize: room.floorType === 'pink_carpet' ? '8px 8px' : undefined
          }}
        >
          {/* Baseboard shadow */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-black/15" />
        </div>

        {/* Placed Furniture Items */}
        {room.furniture.map((item) => (
          <div
            key={item.id}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedFurniture(item.name);
              audio.playPinSound();
            }}
            className="absolute transition-transform hover:scale-110 cursor-pointer flex flex-col items-center select-none"
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: Math.round(item.y)
            }}
            title={item.name}
          >
            <span className="text-3xl filter drop-shadow-md">{item.icon}</span>
            {selectedFurniture === item.name && (
              <span className="absolute -bottom-5 bg-black/80 text-white font-pixel text-xs px-1.5 py-0.5 rounded whitespace-nowrap shadow-sm z-30">
                {item.name}
              </span>
            )}
          </div>
        ))}

        {/* Walking Minimi Avatar */}
        <div
          className="absolute transition-all duration-500 ease-out z-40 select-none"
          style={{
            left: `${minimiPos.x}%`,
            top: `${minimiPos.y}%`,
            transform: 'translate(-50%, -85%)'
          }}
        >
          <MinimiAvatar
            config={minimi}
            size="md"
            showSpeechBubble={true}
            onClick={() => {
              audio.playPinSound();
            }}
          />
        </div>

        {/* Floor hint overlay */}
        <div className="absolute bottom-1 right-2 text-xs text-gray-600 font-pixel bg-white/85 px-2 py-0.5 rounded pointer-events-none">
          방 바닥을 클릭하면 미니미가 걸어가요!
        </div>
      </div>

      {/* Miniroom Footer Links */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs text-[#666] pt-1.5 px-2 font-pixel">
        <div className="flex items-center gap-3">
          <span>
            미니룸 가구 <b className="text-[#f9845b]">{room.furniture.length}</b>개
          </span>
          <span className="text-gray-300">|</span>
          <span className="text-gray-500">테마: {room.theme}</span>
        </div>
        <div className="text-gray-500">팬 메이드 미니룸 (비공식)</div>
      </div>
    </div>
  );
};
