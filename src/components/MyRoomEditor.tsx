import React, { useState } from 'react';
import { MinimiConfig, PlacedFurniture, RoomConfig } from '../types';
import { AVAILABLE_FURNITURE_LIST } from '../data/defaultData';
import { MiniRoomCanvas } from './MiniRoomCanvas';
import { audio } from '../utils/audio';

interface MyRoomEditorProps {
  initialRoom: RoomConfig;
  initialMinimi: MinimiConfig;
  ownerName: string;
  onSave: (room: RoomConfig, minimi: MinimiConfig) => void;
  onClose: () => void;
  userAcorns: number;
  unlockedFurnitureIds: string[];
  onUnlockFurniture: (furnitureId: string, price: number) => boolean;
}

export const MyRoomEditor: React.FC<MyRoomEditorProps> = ({
  initialRoom,
  initialMinimi,
  ownerName,
  onSave,
  onClose,
  userAcorns,
  unlockedFurnitureIds,
  onUnlockFurniture
}) => {
  const [activeTab, setActiveTab] = useState<'minimi' | 'room'>('minimi');
  const [minimi, setMinimi] = useState<MinimiConfig>({ ...initialMinimi });
  const [room, setRoom] = useState<RoomConfig>({
    ...initialRoom,
    furniture: [...initialRoom.furniture]
  });
  const [notice, setNotice] = useState<{ type: 'info' | 'error'; text: string } | null>(null);
  const [pendingUnlock, setPendingUnlock] = useState<(typeof AVAILABLE_FURNITURE_LIST)[0] | null>(null);

  const handleToggleFurniture = (item: (typeof AVAILABLE_FURNITURE_LIST)[0]) => {
    const isLocked = item.priceAcorns > 0 && !unlockedFurnitureIds.includes(item.id);

    if (isLocked) {
      if (userAcorns < item.priceAcorns) {
        setPendingUnlock(null);
        setNotice({
          type: 'error',
          text: `'${item.name}' 해금에는 도토리 ${item.priceAcorns}개가 필요합니다. (보유: ${userAcorns}개)`
        });
        return;
      }
      setNotice(null);
      setPendingUnlock(item);
      audio.playClickSound();
      return;
    }

    audio.playPinSound();
    setPendingUnlock(null);
    const exists = room.furniture.some((f) => f.furnitureId === item.id);
    if (exists) {
      setRoom({
        ...room,
        furniture: room.furniture.filter((f) => f.furnitureId !== item.id)
      });
    } else {
      const nextX = 20 + ((room.furniture.length * 15) % 65);
      const nextY = 35 + ((room.furniture.length * 12) % 45);
      const newPlaced: PlacedFurniture = {
        id: `placed_${Date.now()}`,
        furnitureId: item.id,
        name: item.name,
        x: nextX,
        y: nextY,
        icon: item.icon,
        category: item.category
      };
      setRoom({
        ...room,
        furniture: [...room.furniture, newPlaced]
      });
    }
  };

  const handleConfirmUnlock = () => {
    if (!pendingUnlock) return;
    const success = onUnlockFurniture(pendingUnlock.id, pendingUnlock.priceAcorns);
    if (success) {
      audio.playGiftFanfare();
      setNotice({
        type: 'info',
        text: `'${pendingUnlock.name}' 가구가 해금되었습니다! 한 번 더 누르면 방에 배치됩니다.`
      });
    }
    setPendingUnlock(null);
  };

  const handleSave = () => {
    audio.playAcornSound();
    onSave(room, minimi);
    setNotice({ type: 'info', text: '미니룸과 미니미 배치를 저장했습니다.' });
  };

  return (
    <div className="w-full flex flex-col gap-3 font-pixel">
      {notice && (
        <div
          className={`px-3 py-2 rounded-xs border text-xs flex items-center justify-between gap-2 ${
            notice.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-[#fff7ed] border-[#fed7aa] text-[#9a3412]'
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="font-bold cursor-pointer shrink-0">
            ✕
          </button>
        </div>
      )}

      {pendingUnlock && (
        <div className="px-3 py-2.5 rounded-xs border-2 border-[#ea580c] bg-[#fffbeb] text-xs flex flex-wrap items-center justify-between gap-2">
          <span className="text-[#9a3412] font-bold">
            🌰 도토리 {pendingUnlock.priceAcorns}개로 &apos;{pendingUnlock.name}&apos; 가구를 영구 해금할까요?
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPendingUnlock(null)}
              className="px-2.5 py-1 bg-white border border-gray-300 text-gray-700 rounded-xs cursor-pointer"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleConfirmUnlock}
              className="px-3 py-1 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold rounded-xs cursor-pointer"
            >
              해금하기
            </button>
          </div>
        </div>
      )}

      {/* Editor Header Navigation */}
      <div className="flex flex-wrap items-center justify-between p-2 bg-[#f4f7fa] border border-[#cbd5e1] rounded-xs text-xs gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            onClick={() => {
              setActiveTab('minimi');
              audio.playClickSound();
            }}
            className={`px-3 py-1 rounded-xs transition-colors cursor-pointer ${
              activeTab === 'minimi'
                ? 'bg-[#ff7e36] text-white font-bold'
                : 'bg-white border border-[#ccc] text-[#555] hover:bg-gray-100'
            }`}
          >
            👗 미니미 캐릭터 꾸미기
          </button>
          <button
            onClick={() => {
              setActiveTab('room');
              audio.playClickSound();
            }}
            className={`px-3 py-1 rounded-xs transition-colors cursor-pointer ${
              activeTab === 'room'
                ? 'bg-[#ff7e36] text-white font-bold'
                : 'bg-white border border-[#ccc] text-[#555] hover:bg-gray-100'
            }`}
          >
            🛋️ 마이룸 가구 & 벽지 꾸미기
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-[#fffbeb] border border-[#fde68a] px-2 py-0.5 rounded text-xs text-[#b45309] font-bold">
            <span>내 도토리: 🌰 {userAcorns}개</span>
          </div>
          <button
            onClick={onClose}
            className="px-2.5 py-1 bg-white border border-gray-300 text-gray-700 rounded-xs hover:bg-gray-100 cursor-pointer"
          >
            홈 미니룸으로
          </button>
          <button
            onClick={handleSave}
            className="px-3 py-1 bg-[#2b6cb0] hover:bg-[#2c5282] text-white rounded-xs font-bold shadow-sm cursor-pointer"
          >
            배치 저장하기
          </button>
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="bg-white p-2 border border-[#cbd5e1] rounded-xs shadow-xs">
        <MiniRoomCanvas
          room={room}
          minimi={minimi}
          ownerName={ownerName}
        />
      </div>

      {/* Control Panels */}
      <div className="bg-white p-3 border border-[#cbd5e1] rounded-xs text-xs flex flex-col gap-3">
        {activeTab === 'minimi' ? (
          /* Minimi Customization Controls */
          <div className="flex flex-col gap-3">
            {/* Speech Bubble */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                미니미 말풍선 메세지 (미니룸 위에 노출됨)
              </label>
              <input
                type="text"
                value={minimi.bubbleMessage}
                onChange={(e) => setMinimi({ ...minimi, bubbleMessage: e.target.value })}
                placeholder="예: 오늘도 들러주셔서 감사해요! 퍼가요~♡"
                className="w-full p-1.5 border border-gray-300 rounded-xs focus:border-[#ff7e36] outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* Hair Style */}
              <div className="border border-gray-200 p-2 rounded-xs bg-[#fafafa]">
                <span className="font-bold text-gray-700 block mb-1.5">헤어스타일</span>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  {[
                    { id: 'classic_bob', label: '클래식 단발' },
                    { id: 'twintail', label: '양갈래 묶음' },
                    { id: 'shaggy_y2k', label: 'Y2K 샤기컷' },
                    { id: 'wavy_long', label: '웨이브 롱' },
                    { id: 'short_cut', label: '댄디 숏컷' },
                    { id: 'cap_style', label: '스포티 볼캡' }
                  ].map((h) => (
                    <button
                      key={h.id}
                      onClick={() => {
                        setMinimi({ ...minimi, hairStyle: h.id as any });
                        audio.playClickSound();
                      }}
                      className={`p-1 border rounded-xs text-center cursor-pointer ${
                        minimi.hairStyle === h.id
                          ? 'bg-[#ff7e36] text-white border-[#ff7e36] font-bold'
                          : 'bg-white border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Top Clothing */}
              <div className="border border-gray-200 p-2 rounded-xs bg-[#fafafa]">
                <span className="font-bold text-gray-700 block mb-1.5">상의 (Top)</span>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  {[
                    { id: 'pink_cardigan', label: '핑크 가디건' },
                    { id: 'denim_jacket', label: '데님 청자켓' },
                    { id: 'vintage_knit', label: '케이블 니트' },
                    { id: 'retro_hoodie', label: '빈티지 후드' },
                    { id: 'school_look', label: '클래식 교복' },
                    { id: 'stripe_t', label: '스트라이프 티' }
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setMinimi({ ...minimi, top: t.id as any });
                        audio.playClickSound();
                      }}
                      className={`p-1 border rounded-xs text-center cursor-pointer ${
                        minimi.top === t.id
                          ? 'bg-[#ff7e36] text-white border-[#ff7e36] font-bold'
                          : 'bg-white border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom Clothing */}
              <div className="border border-gray-200 p-2 rounded-xs bg-[#fafafa]">
                <span className="font-bold text-gray-700 block mb-1.5">하의 (Bottom)</span>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  {[
                    { id: 'pleated_skirt', label: '플리츠 스커트' },
                    { id: 'cargo_pants', label: '와이드 카고팬츠' },
                    { id: 'wide_denim', label: '와이드 청바지' },
                    { id: 'check_skirt', label: '레드 체크스커트' },
                    { id: 'track_pants', label: '트레이닝 팬츠' }
                  ].map((b) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        setMinimi({ ...minimi, bottom: b.id as any });
                        audio.playClickSound();
                      }}
                      className={`p-1 border rounded-xs text-center cursor-pointer ${
                        minimi.bottom === b.id
                          ? 'bg-[#ff7e36] text-white border-[#ff7e36] font-bold'
                          : 'bg-white border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accessories */}
              <div className="border border-gray-200 p-2 rounded-xs bg-[#fafafa]">
                <span className="font-bold text-gray-700 block mb-1.5">소품 / 액세서리</span>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  {[
                    { id: 'headphones', label: '레트로 헤드폰 🎧' },
                    { id: 'glasses', label: '긱시크 안경 👓' },
                    { id: 'retro_camera', label: '필름 카메라 📷' },
                    { id: 'beanie', label: '따뜻한 비니 🧢' },
                    { id: 'scarf', label: '빨간 목도리 🧣' },
                    { id: 'none', label: '착용 안 함' }
                  ].map((a) => (
                    <button
                      key={a.id}
                      onClick={() => {
                        setMinimi({ ...minimi, accessory: a.id as any });
                        audio.playClickSound();
                      }}
                      className={`p-1 border rounded-xs text-center cursor-pointer ${
                        minimi.accessory === a.id
                          ? 'bg-[#ff7e36] text-white border-[#ff7e36] font-bold'
                          : 'bg-white border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Facial Expressions */}
              <div className="border border-gray-200 p-2 rounded-xs bg-[#fafafa]">
                <span className="font-bold text-gray-700 block mb-1.5">표정 (Expression)</span>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  {[
                    { id: 'happy', label: '해맑게 웃기 ^▽^' },
                    { id: 'smile', label: '잔잔한 미소 ^_^' },
                    { id: 'wink', label: '상큼한 윙크 >_O' },
                    { id: 'cool', label: '쿨한 선글라스 B-)' },
                    { id: 'crying', label: '흑흑 눈물 T_T' }
                  ].map((e) => (
                    <button
                      key={e.id}
                      onClick={() => {
                        setMinimi({ ...minimi, moodExpression: e.id as any });
                        audio.playClickSound();
                      }}
                      className={`p-1 border rounded-xs text-center cursor-pointer ${
                        minimi.moodExpression === e.id
                          ? 'bg-[#ff7e36] text-white border-[#ff7e36] font-bold'
                          : 'bg-white border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      {e.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hair Color */}
              <div className="border border-gray-200 p-2 rounded-xs bg-[#fafafa]">
                <span className="font-bold text-gray-700 block mb-1.5">염색 색상</span>
                <div className="flex items-center gap-2 mt-1">
                  {[
                    { color: '#4a2511', name: '초코브라운' },
                    { color: '#1a1a1a', name: '자연흑발' },
                    { color: '#d97706', name: '골드블론드' },
                    { color: '#ec4899', name: '베이비핑크' },
                    { color: '#881337', name: '와인레드' }
                  ].map((c) => (
                    <button
                      key={c.color}
                      onClick={() => {
                        setMinimi({ ...minimi, hairColor: c.color });
                        audio.playClickSound();
                      }}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                        minimi.hairColor === c.color ? 'border-black ring-2 ring-orange-300' : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: c.color }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Mini Room Decoration Controls */
          <div className="flex flex-col gap-3">
            {/* Wallpaper & Floor Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-gray-200 p-2.5 rounded-xs bg-[#fafafa]">
                <span className="font-bold text-gray-700 block mb-1.5">벽지 패턴 & 색상</span>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {[
                    { id: 'hearts', label: '러블리 하트 💖', color: '#ffe4ea' },
                    { id: 'stripes', label: '사이버 스트라이프 🌐', color: '#e0f2fe' },
                    { id: 'dots', label: '파스텔 도트 🟡', color: '#fef3c7' },
                    { id: 'wood', label: '클래식 우드 루버 🪵', color: '#fef3c7' }
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setRoom({
                          ...room,
                          wallpaperPattern: p.id as any,
                          wallpaperColor: p.color
                        });
                        audio.playClickSound();
                      }}
                      className={`p-1.5 border rounded-xs text-center cursor-pointer ${
                        room.wallpaperPattern === p.id
                          ? 'bg-[#ff7e36] text-white border-[#ff7e36] font-bold'
                          : 'bg-white border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border border-gray-200 p-2.5 rounded-xs bg-[#fafafa]">
                <span className="font-bold text-gray-700 block mb-1.5">바닥 마감재</span>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {[
                    { id: 'wood_parquet', label: '원목 파켓 마루 🪵' },
                    { id: 'check_tile', label: '모던 체크 타일 🏁' },
                    { id: 'pink_carpet', label: '핑크 극세사 카펫 🌸' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => {
                        setRoom({ ...room, floorType: f.id as any });
                        audio.playClickSound();
                      }}
                      className={`p-1.5 border rounded-xs text-center cursor-pointer ${
                        room.floorType === f.id
                          ? 'bg-[#ff7e36] text-white border-[#ff7e36] font-bold'
                          : 'bg-white border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Furniture Placement Palette with Acorn Unlockables */}
            <div>
              <div className="flex flex-wrap items-center justify-between mb-1.5 gap-1">
                <span className="font-bold text-gray-700">가구 & 인테리어 소품 배치</span>
                <span className="text-xs text-gray-500">
                  자물쇠(🔒) 아이템은 도토리로 해금 가능 (배치된 가구: {room.furniture.length}개)
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                {AVAILABLE_FURNITURE_LIST.map((item) => {
                  const isPlaced = room.furniture.some((f) => f.furnitureId === item.id);
                  const isLocked = item.priceAcorns > 0 && !unlockedFurnitureIds.includes(item.id);

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleToggleFurniture(item)}
                      className={`p-2 border rounded-xs flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                        isLocked
                          ? 'bg-[#fffbeb] border-[#fde68a] hover:border-amber-400 opacity-90'
                          : isPlaced
                          ? 'bg-[#fff7ed] border-[#ff7e36] ring-1 ring-[#ff7e36]'
                          : 'bg-white border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="relative">
                        <span className="text-2xl">{item.icon}</span>
                        {isLocked && (
                          <span className="absolute -top-1 -right-1.5 text-xs">🔒</span>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-gray-800 text-center leading-tight truncate w-full">
                        {item.name}
                      </span>

                      {/* Status / Unlock button badge */}
                      {isLocked ? (
                        <span className="text-xs px-1.5 py-0.5 bg-[#ea580c] text-white rounded font-bold">
                          🌰 {item.priceAcorns}개 해금
                        </span>
                      ) : isPlaced ? (
                        <span className="text-xs px-1.5 py-0.5 bg-[#ff7e36] text-white rounded">
                          배치됨 ✓
                        </span>
                      ) : (
                        <span className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded">
                          + 배치
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
