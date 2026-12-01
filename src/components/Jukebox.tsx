import React, { useState } from 'react';
import { BgmTrack } from '../types';
import { audio } from '../utils/audio';

interface JukeboxProps {
  tracks: BgmTrack[];
  activeTrackId: string;
  isPlaying: boolean;
  onPlayTrack: (trackId: string) => void;
  onPauseTrack: () => void;
  onAddCustomTrack: (newTrack: BgmTrack) => void;
  onSetRepresentativeBgm: (trackId: string) => void;
  userAcorns: number;
  onBuyTrack: (trackId: string, price: number) => boolean;
}

export const Jukebox: React.FC<JukeboxProps> = ({
  tracks,
  activeTrackId,
  isPlaying,
  onPlayTrack,
  onPauseTrack,
  onAddCustomTrack,
  onSetRepresentativeBgm,
  userAcorns,
  onBuyTrack
}) => {
  const [activeTab, setActiveTab] = useState<'my_tracks' | 'shop'>('my_tracks');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newYear, setNewYear] = useState<number>(2004);
  const [selectedMelody, setSelectedMelody] = useState<'bgm_y' | 'bgm_cat' | 'bgm_loved' | 'bgm_fly' | 'bgm_snow' | 'bgm_thorn' | 'bgm_lovely' | 'bgm_address'>('bgm_y');
  const [volume, setVolume] = useState<number>(50);
  const [notice, setNotice] = useState<{ type: 'info' | 'error'; text: string } | null>(null);

  const activeTrack = tracks.find((t) => t.id === activeTrackId) || tracks[0];

  const myPurchasedTracks = tracks.filter((t) => t.isPurchased !== false);
  const shopTracks = tracks.filter((t) => t.isPurchased === false);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
    audio.setVolume(val / 100);
  };

  const handlePurchase = (track: BgmTrack) => {
    const price = track.priceAcorns ?? 5;
    if (userAcorns < price) {
      setNotice({
        type: 'error',
        text: `보유한 도토리(${userAcorns}개)가 부족합니다. 상단 도토리 충전소에서 충전해 주세요.`
      });
      return;
    }
    const success = onBuyTrack(track.id, price);
    if (success) {
      audio.playGiftFanfare();
      setNotice({
        type: 'info',
        text: `'${track.title} - ${track.artist}' BGM을 도토리 ${price}개로 구매해 내 보관함에 추가했습니다.`
      });
    }
  };

  const handleCreateTrack = () => {
    if (!newTitle.trim() || !newArtist.trim()) {
      setNotice({ type: 'error', text: '곡명과 아티스트를 모두 입력해 주세요.' });
      return;
    }
    if (userAcorns < 5) {
      setNotice({
        type: 'error',
        text: `BGM 직접 등록에는 도토리 5개가 필요합니다. (현재 보유: ${userAcorns}개)`
      });
      return;
    }
    const success = onBuyTrack(`custom_${Date.now()}`, 5);
    if (!success) return;

    const newTrack: BgmTrack = {
      id: selectedMelody,
      title: newTitle.trim(),
      artist: newArtist.trim(),
      year: newYear,
      durationSec: 210,
      mood: '나만의 감성 BGM',
      notesData: [],
      priceAcorns: 5,
      isPurchased: true
    };
    onAddCustomTrack(newTrack);
    setIsAddModalOpen(false);
    setNewTitle('');
    setNewArtist('');
    audio.playGiftFanfare();
    setNotice({ type: 'info', text: '나만의 커스텀 BGM이 도토리 5개로 등록되었습니다.' });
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
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-bold cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      )}
      {/* Retro Flash Audio Player Banner */}
      <div className="bg-gradient-to-r from-[#2c3e50] to-[#34495e] border-2 border-[#1a252f] p-3 rounded-xs text-white shadow-md flex flex-col sm:flex-row items-center gap-4">
        {/* Cassette Tape / CD player Animation */}
        <div className="relative w-36 bg-[#111] border border-gray-600 rounded-sm p-2 flex flex-col justify-between gap-1.5 shadow-inner shrink-0">
          <div className="flex items-center justify-between text-xs text-gray-300">
            <span>RETRO</span>
            <span>HI-FI</span>
          </div>

          <div className="flex items-center justify-around py-1 bg-[#222] border border-gray-700 rounded-xs">
            {/* Left Gear */}
            <div
              className={`w-7 h-7 rounded-full border-2 border-dashed border-gray-400 flex items-center justify-center ${
                isPlaying ? 'animate-spin' : ''
              }`}
              style={{ animationDuration: '3s' }}
            >
              <div className="w-2.5 h-2.5 bg-gray-600 rounded-full" />
            </div>
            <div className="w-6 h-2 bg-gray-800 rounded-xs" />
            {/* Right Gear */}
            <div
              className={`w-7 h-7 rounded-full border-2 border-dashed border-gray-400 flex items-center justify-center ${
                isPlaying ? 'animate-spin' : ''
              }`}
              style={{ animationDuration: '3s' }}
            >
              <div className="w-2.5 h-2.5 bg-gray-600 rounded-full" />
            </div>
          </div>

          <div className="text-xs text-center text-yellow-300 truncate font-mono">
            {isPlaying ? '▶ PLAYING' : '■ STOPPED'}
          </div>
        </div>

        {/* Track Title and Controls */}
        <div className="flex-1 flex flex-col gap-2 w-full">
          <div>
            <div className="text-xs text-gray-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              <span>미니홈피 대표 배경음악</span>
              <span>• {activeTrack.year}년 감성</span>
            </div>
            <h3 className="text-sm font-bold text-yellow-300 truncate mt-0.5">
              {activeTrack.title} - {activeTrack.artist}
            </h3>
          </div>

          {/* Player Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {isPlaying ? (
              <button
                onClick={() => {
                  onPauseTrack();
                  audio.playClickSound();
                }}
                className="px-3 py-1 bg-[#e53e3e] hover:bg-[#c53030] text-white text-xs font-bold rounded-xs cursor-pointer shadow-sm"
              >
                ❚❚ 일시정지
              </button>
            ) : (
              <button
                onClick={() => {
                  onPlayTrack(activeTrack.id);
                  audio.playClickSound();
                }}
                className="px-3 py-1 bg-[#38a169] hover:bg-[#2f855a] text-white text-xs font-bold rounded-xs cursor-pointer shadow-sm"
              >
                ▶ 재생하기
              </button>
            )}

            {/* Volume Control */}
            <div className="flex items-center gap-1.5 text-xs text-gray-200 ml-auto">
              <span>🔊</span>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={handleVolumeChange}
                className="w-20 accent-[#ff7e36] cursor-pointer"
              />
              <span className="text-xs w-9">{volume}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Playlist & Acorn Shop Tabs */}
      <div className="bg-white border border-[#cbd5e1] p-3 rounded-xs flex flex-col gap-3">
        {/* Navigation Subtabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#e2e8f0]">
          <div className="flex items-center gap-1 text-xs">
            <button
              onClick={() => {
                setActiveTab('my_tracks');
                audio.playClickSound();
              }}
              className={`px-3 py-1 rounded-xs font-bold cursor-pointer transition-colors ${
                activeTab === 'my_tracks'
                  ? 'bg-[#ff7e36] text-white'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              🎵 내 보유 BGM ({myPurchasedTracks.length}곡)
            </button>
            <button
              onClick={() => {
                setActiveTab('shop');
                audio.playClickSound();
              }}
              className={`px-3 py-1 rounded-xs font-bold cursor-pointer transition-colors ${
                activeTab === 'shop'
                  ? 'bg-[#ea580c] text-white'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              🌰 도토리 BGM 상점 ({shopTracks.length}곡 구매가능)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="text-xs text-[#b45309] font-bold bg-[#fffbeb] px-2 py-0.5 rounded border border-[#fde68a]">
              <span>내 도토리: 🌰 {userAcorns}개</span>
            </div>
            <button
              onClick={() => {
                setIsAddModalOpen(true);
                audio.playClickSound();
              }}
              className="px-2.5 py-1 bg-[#2b6cb0] hover:bg-[#2c5282] text-white text-xs font-bold rounded-xs cursor-pointer"
            >
              + 새 BGM 직접 등록 (🌰 5개)
            </button>
          </div>
        </div>

        {/* TAB 1: MY TRACKS TABLE */}
        {activeTab === 'my_tracks' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#f1f5f9] text-gray-600 border-b border-gray-200 text-xs">
                  <th className="p-2 w-12 text-center">번호</th>
                  <th className="p-2">곡명 / 아티스트</th>
                  <th className="p-2 w-20 text-center">발매년도</th>
                  <th className="p-2 w-28 text-center">분위기</th>
                  <th className="p-2 w-40 text-center">설정 / 듣기</th>
                </tr>
              </thead>
              <tbody>
                {myPurchasedTracks.map((t, index) => {
                  const isCurrent = activeTrackId === t.id;
                  return (
                    <tr
                      key={t.id}
                      className={`border-b border-gray-100 transition-colors ${
                        isCurrent ? 'bg-[#fff7ed]' : 'hover:bg-gray-50'
                      }`}
                    >
                      <td className="p-2 text-center text-gray-500">{index + 1}</td>
                      <td className="p-2">
                        <div className="flex items-center gap-2">
                          {isCurrent && isPlaying && (
                            <span className="text-[#ff7e36] text-xs font-bold shrink-0">▶ 재생중</span>
                          )}
                          <div>
                            <div className={`font-semibold ${isCurrent ? 'text-[#ff7e36]' : 'text-gray-800'}`}>
                              {t.title}
                            </div>
                            <div className="text-xs text-gray-500">{t.artist}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-2 text-center text-gray-600 text-xs">{t.year}년</td>
                      <td className="p-2 text-center text-gray-600 text-xs">{t.mood}</td>
                      <td className="p-2 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              if (isCurrent && isPlaying) {
                                onPauseTrack();
                              } else {
                                onPlayTrack(t.id);
                              }
                              audio.playClickSound();
                            }}
                            className={`px-2 py-0.5 rounded text-xs cursor-pointer ${
                              isCurrent && isPlaying
                                ? 'bg-red-500 text-white'
                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}
                          >
                            {isCurrent && isPlaying ? '정지' : '듣기'}
                          </button>
                          <button
                            onClick={() => {
                              onSetRepresentativeBgm(t.id);
                              audio.playAcornSound();
                            }}
                            disabled={isCurrent}
                            className={`px-2 py-0.5 rounded text-xs cursor-pointer ${
                              isCurrent
                                ? 'bg-[#ff7e36] text-white font-bold opacity-85 cursor-default'
                                : 'bg-white border border-[#ff7e36] text-[#ff7e36] hover:bg-orange-50'
                            }`}
                          >
                            {isCurrent ? '대표곡 ✓' : '대표 지정'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: ACORN BGM SHOP */}
        {activeTab === 'shop' && (
          <div className="flex flex-col gap-2">
            <div className="text-xs text-gray-700 bg-[#fffbeb] p-2.5 border border-[#fde68a] rounded-xs flex flex-wrap items-center justify-between gap-2">
              <span>
                💡 2000년대 추억의 명곡을 <b>도토리 5개</b>로 구매하여 내 미니홈피 대표곡으로 등록하세요!
              </span>
              <span className="font-bold text-[#b45309]">보유 도토리: 🌰 {userAcorns}개</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {shopTracks.map((track) => (
                <div
                  key={track.id}
                  className="bg-white border-2 border-gray-200 hover:border-orange-300 p-2.5 rounded-xs flex items-center justify-between gap-2 shadow-xs transition-colors"
                >
                  <div className="truncate mr-1">
                    <div className="font-bold text-gray-800 text-xs truncate">{track.title}</div>
                    <div className="text-xs text-gray-500 truncate">
                      {track.artist} ({track.year}년 • {track.mood})
                    </div>
                    <div className="text-xs text-[#ea580c] font-bold mt-0.5">
                      가격: 🌰 {track.priceAcorns ?? 5}개 (가상 재화)
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        onPlayTrack(track.id);
                        audio.playClickSound();
                      }}
                      className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs rounded cursor-pointer"
                    >
                      ▶ 듣기
                    </button>
                    <button
                      onClick={() => handlePurchase(track)}
                      className="px-2.5 py-1 bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-bold rounded cursor-pointer shadow-2xs"
                    >
                      🌰 구매
                    </button>
                  </div>
                </div>
              ))}

              {shopTracks.length === 0 && (
                <div className="col-span-full p-8 text-center bg-gray-50 border border-dashed border-gray-300 text-gray-500 text-xs">
                  상점의 모든 BGM을 구매하셨습니다! 진정한 2000s 레트로 BGM 마니아시네요!
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Custom Track Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 backdrop-blur-xs">
          <div className="bg-white border-2 border-[#555] rounded-xs shadow-2xl max-w-md w-full p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-gray-200">
              <span className="font-bold text-xs text-gray-800">새 미니홈피 BGM 추가하기 (도토리 5개 필요)</span>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-black cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-2 text-xs">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">노래 제목 *</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="예: 응급실 (Izi) 또는 너에게 난 나에게 넌"
                  className="w-full p-1.5 border border-gray-300 rounded-xs outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">가수 / 아티스트 *</label>
                <input
                  type="text"
                  value={newArtist}
                  onChange={(e) => setNewArtist(e.target.value)}
                  placeholder="예: Izi / 자전거 탄 풍경"
                  className="w-full p-1.5 border border-gray-300 rounded-xs outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">발매 년도</label>
                <input
                  type="number"
                  value={newYear}
                  onChange={(e) => setNewYear(Number(e.target.value))}
                  className="w-full p-1.5 border border-gray-300 rounded-xs outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  사운드 신디사이저 멜로디 테마 선택
                </label>
                <select
                  value={selectedMelody}
                  onChange={(e) => setSelectedMelody(e.target.value as any)}
                  className="w-full p-1.5 border border-gray-300 rounded-xs bg-white outline-none"
                >
                  <option value="bgm_y">프리스타일 - Y (감성 힙합 루프)</option>
                  <option value="bgm_cat">체리필터 - 낭만고양이 (신나는 펑크 록)</option>
                  <option value="bgm_loved">YB - 사랑했나봐 (록 발라드)</option>
                  <option value="bgm_fly">에픽하이 - Fly (희망찬 힙합)</option>
                  <option value="bgm_snow">박효신 - 눈의 꽃 (겨울 발라드)</option>
                  <option value="bgm_thorn">버즈 - 가시 (록발라드)</option>
                  <option value="bgm_lovely">김종국 - 사랑스러워 (댄스팝)</option>
                  <option value="bgm_address">프리스타일 - 수취인불명 (힙합)</option>
                </select>
              </div>

              <div className="bg-[#fffbeb] p-2 rounded text-xs text-[#b45309] font-semibold border border-[#fde68a]">
                🌰 도토리 5개가 차감됩니다. (내 보유 도토리: {userAcorns}개)
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-200">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="px-3 py-1 bg-gray-200 text-gray-700 text-xs rounded-xs cursor-pointer"
              >
                취소
              </button>
              <button
                onClick={handleCreateTrack}
                className="px-3 py-1 bg-[#ea580c] text-white text-xs font-bold rounded-xs hover:bg-[#c2410c] cursor-pointer"
              >
                BGM 등록 (🌰 5개 결제)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
