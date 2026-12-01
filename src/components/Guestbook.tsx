import React, { useState } from 'react';
import { GuestbookEntry, IlchonNote } from '../types';
import { isFictionalAuthor } from '../data/defaultData';
import { audio } from '../utils/audio';

interface GuestbookProps {
  ilchonNotes: IlchonNote[];
  guestbookEntries: GuestbookEntry[];
  onAddIlchonNote: (note: IlchonNote) => void;
  onAddGuestbookEntry: (entry: GuestbookEntry) => void;
  onDeleteGuestbookEntry: (id: string) => void;
  userAcorns: number;
  onSpendAcorns: (amount: number, reason: string) => boolean;
}

export const Guestbook: React.FC<GuestbookProps> = ({
  ilchonNotes,
  guestbookEntries,
  onAddIlchonNote,
  onAddGuestbookEntry,
  onDeleteGuestbookEntry,
  userAcorns,
  onSpendAcorns
}) => {
  const [activeTab, setActiveTab] = useState<'guestbook' | 'ilchon'>('guestbook');
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  // Ilchon Note Form
  const [ilchonAuthor, setIlchonAuthor] = useState('');
  const [ilchonRelation, setIlchonRelation] = useState('취향메이트');
  const [ilchonText, setIlchonText] = useState('');
  const [ilchonAcorns, setIlchonAcorns] = useState<number>(0);

  // Guestbook Form
  const [gbAuthor, setGbAuthor] = useState('');
  const [gbContent, setGbContent] = useState('');
  const [gbIsSecret, setGbIsSecret] = useState(false);
  const [gbSticker, setGbSticker] = useState<GuestbookEntry['sticker']>('heart');
  const [gbAcorns, setGbAcorns] = useState<number>(0);

  const showNotice = (msg: string) => {
    setNoticeMsg(msg);
    window.setTimeout(() => {
      setNoticeMsg((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  const handleSubmitIlchon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ilchonText.trim()) return;

    if (ilchonAcorns > 0) {
      if (userAcorns < ilchonAcorns) {
        showNotice(`보유한 도토리(${userAcorns}개)가 부족합니다. 상단에서 도토리를 먼저 충전해 주세요.`);
        return;
      }
      onSpendAcorns(ilchonAcorns, `일촌평 작성 시 도토리 ${ilchonAcorns}개 선물`);
      audio.playGiftFanfare();
    } else {
      audio.playAcornSound();
    }

    const newNote: IlchonNote = {
      id: `il_${Date.now()}`,
      authorName: ilchonAuthor.trim() || '방문자',
      authorHompyId: 'user_guest',
      relationTitle: ilchonRelation.trim() || '일촌',
      content: ilchonText.trim(),
      createdAt: '2004.10.25 14:15',
      giftAcorns: ilchonAcorns > 0 ? ilchonAcorns : undefined,
      isFictional: false
    };

    onAddIlchonNote(newNote);
    setIlchonText('');
    setIlchonAcorns(0);
    if (ilchonAcorns > 0) {
      showNotice(`일촌평과 함께 도토리 ${ilchonAcorns}개가 선물되었습니다.`);
    }
  };

  const handleSubmitGb = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gbContent.trim()) return;

    if (gbAcorns > 0) {
      if (userAcorns < gbAcorns) {
        showNotice(`보유한 도토리(${userAcorns}개)가 부족합니다. 상단에서 도토리를 먼저 충전해 주세요.`);
        return;
      }
      onSpendAcorns(gbAcorns, `방명록 작성 시 도토리 ${gbAcorns}개 선물`);
      audio.playGiftFanfare();
    } else {
      audio.playAcornSound();
    }

    const newEntry: GuestbookEntry = {
      id: `gb_${Date.now()}`,
      authorName: gbAuthor.trim() || '방문자',
      authorHompyId: 'user_guest',
      avatarIcon: gbSticker === 'acorn' ? '🌰' : gbSticker === 'camera' ? '📷' : '🎀',
      content: gbContent.trim(),
      createdAt: '2004.10.25 14:20',
      isSecret: gbIsSecret,
      sticker: gbSticker,
      giftAcorns: gbAcorns > 0 ? gbAcorns : undefined,
      isFictional: false
    };

    onAddGuestbookEntry(newEntry);
    setGbContent('');
    setGbAcorns(0);
    if (gbAcorns > 0) {
      showNotice(`방명록과 함께 도토리 ${gbAcorns}개가 선물되었습니다.`);
    }
  };

  const stickerIcons: Record<GuestbookEntry['sticker'], string> = {
    acorn: '🌰 도토리',
    heart: '💖 하트',
    star: '⭐ 황금별',
    coffee: '☕ 커피',
    camera: '📷 필름카메라',
    smile: '😊 스마일'
  };

  return (
    <div className="w-full flex flex-col gap-3 font-pixel text-xs">
      {/* Fictional Characters Notice Banner */}
      <div className="px-3 py-2 bg-[#f8fafc] border border-[#cbd5e1] rounded-xs text-xs text-gray-700 leading-relaxed">
        <b>가상 인물 안내:</b> 방명록과 일촌평에 기본 등록된 <b>준호, 소희, 하라, 민우, 익명 1촌</b> 등은 과제 시연을 위해 만든 <b>가상 인물</b>입니다.
      </div>

      {noticeMsg && (
        <div className="px-3 py-2 bg-[#fff7ed] border border-[#ffcca8] text-[#9a3412] text-xs font-bold rounded-xs">
          {noticeMsg}
        </div>
      )}

      {/* Subtab Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-[#f4f7fa] border border-[#cbd5e1] rounded-xs text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('guestbook');
              audio.playClickSound();
            }}
            className={`px-3 py-1.5 rounded-xs transition-colors cursor-pointer ${
              activeTab === 'guestbook'
                ? 'bg-[#ff7e36] text-white font-bold'
                : 'bg-white border border-[#ccc] text-[#555] hover:bg-gray-100'
            }`}
          >
            📖 방명록 ({guestbookEntries.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('ilchon');
              audio.playClickSound();
            }}
            className={`px-3 py-1.5 rounded-xs transition-colors cursor-pointer ${
              activeTab === 'ilchon'
                ? 'bg-[#ff7e36] text-white font-bold'
                : 'bg-white border border-[#ccc] text-[#555] hover:bg-gray-100'
            }`}
          >
            ★ 일촌평 ({ilchonNotes.length})
          </button>
        </div>

        <div className="text-xs text-[#b45309] font-bold flex items-center gap-1 pr-1">
          <span>🌰 내 도토리: {userAcorns}개</span>
        </div>
      </div>

      {/* 1. Ilchon Notes View */}
      {activeTab === 'ilchon' && (
        <div className="flex flex-col gap-3">
          {/* Write Ilchon Note Form with Acorn Gifting */}
          <form
            onSubmit={handleSubmitIlchon}
            className="p-3 bg-[#fffaf5] border border-[#ffcca8] rounded-xs flex flex-col gap-2.5 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ffd7be] pb-2">
              <div className="flex items-center gap-1.5 w-full sm:w-auto shrink-0">
                <input
                  type="text"
                  placeholder="내 닉네임"
                  value={ilchonAuthor}
                  onChange={(e) => setIlchonAuthor(e.target.value)}
                  className="w-24 p-1.5 border border-gray-300 rounded-xs bg-white text-xs outline-none"
                />
                <span className="text-gray-400">/</span>
                <input
                  type="text"
                  placeholder="일촌명"
                  value={ilchonRelation}
                  onChange={(e) => setIlchonRelation(e.target.value)}
                  className="w-28 p-1.5 border border-gray-300 rounded-xs bg-white text-xs outline-none"
                />
              </div>

              {/* Acorn Gift Selector */}
              <div className="flex items-center gap-1.5 text-xs bg-white border border-[#ffcca8] px-2 py-1 rounded">
                <span className="text-amber-800 font-bold">🌰 도토리 선물:</span>
                <select
                  value={ilchonAcorns}
                  onChange={(e) => setIlchonAcorns(Number(e.target.value))}
                  className="bg-transparent font-bold text-[#ea580c] outline-none cursor-pointer text-xs"
                >
                  <option value={0}>선물 안 함</option>
                  <option value={1}>도토리 1개 선물</option>
                  <option value={3}>도토리 3개 선물</option>
                  <option value={5}>도토리 5개 선물</option>
                  <option value={10}>도토리 10개 선물</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                placeholder="일촌평을 적어주세요 (예: 사진 속 가구 정보 득템!)"
                value={ilchonText}
                onChange={(e) => setIlchonText(e.target.value)}
                className="flex-1 p-2 border border-gray-300 rounded-xs bg-white text-xs outline-none focus:border-[#ff7e36]"
              />

              <button
                type="submit"
                className="px-4 py-2 bg-[#ff7e36] hover:bg-[#ea580c] text-white rounded-xs font-bold cursor-pointer shrink-0 shadow-2xs text-xs"
              >
                {ilchonAcorns > 0 ? `등록 (🌰 ${ilchonAcorns}개 선물)` : '등록'}
              </button>
            </div>
          </form>

          {/* Ilchon Notes List */}
          <div className="bg-white border border-[#cbd5e1] p-3 rounded-xs flex flex-col gap-2">
            <div className="text-xs font-bold text-[#ff7e36] border-b border-[#ffe2cf] pb-1.5 flex flex-wrap items-center justify-between gap-1">
              <span>일촌평 목록</span>
              <span className="text-xs text-gray-500 font-normal">기본 등록 인물은 가상 인물입니다</span>
            </div>

            <div className="flex flex-col divide-y divide-dashed divide-gray-200">
              {ilchonNotes.map((note) => {
                const fictional = isFictionalAuthor(note.authorName, note.authorHompyId, note.isFictional);
                return (
                  <div key={note.id} className="py-2.5 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 text-xs">
                    <div className="flex flex-wrap items-baseline gap-1.5 leading-relaxed">
                      <span className="text-[#3182ce] font-semibold">{note.content}</span>
                      <span className="text-gray-600 text-xs">
                        ({note.authorName}
                        {fictional && <span className="text-[#be185d] font-bold"> · 가상 인물</span>}{' '}
                        <span className="text-[#ff7e36]">★{note.relationTitle}</span>)
                      </span>
                      {note.giftAcorns && note.giftAcorns > 0 && (
                        <span className="text-[#ea580c] font-bold text-xs">
                          · 🌰 {note.giftAcorns}개 선물
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400 whitespace-nowrap shrink-0">{note.createdAt}</span>
                  </div>
                );
              })}

              {ilchonNotes.length === 0 && (
                <div className="py-4 text-center text-gray-500 text-xs">등록된 일촌평이 없습니다.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Guestbook View */}
      {activeTab === 'guestbook' && (
        <div className="flex flex-col gap-3">
          {/* Write Guestbook Form with Acorn Gifting */}
          <form onSubmit={handleSubmitGb} className="p-3 bg-white border border-[#cbd5e1] rounded-xs flex flex-col gap-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-700">작성자:</span>
                <input
                  type="text"
                  placeholder="닉네임"
                  value={gbAuthor}
                  onChange={(e) => setGbAuthor(e.target.value)}
                  className="p-1.5 border border-gray-300 rounded-xs w-28 text-xs outline-none"
                />
              </div>

              {/* Acorn Gift Selector */}
              <div className="flex items-center gap-1.5 bg-[#fffbeb] border border-[#fde68a] px-2 py-1 rounded text-xs">
                <span className="font-bold text-[#b45309]">🌰 도토리 선물:</span>
                <select
                  value={gbAcorns}
                  onChange={(e) => setGbAcorns(Number(e.target.value))}
                  className="bg-transparent font-bold text-[#ea580c] outline-none cursor-pointer text-xs"
                >
                  <option value={0}>선물 없음</option>
                  <option value={1}>🌰 1개 선물</option>
                  <option value={3}>🌰 3개 선물</option>
                  <option value={5}>🌰 5개 선물</option>
                  <option value={10}>🌰 10개 선물</option>
                  <option value={20}>🌰 20개 선물</option>
                </select>
              </div>

              {/* Sticker Selector */}
              <div className="flex items-center gap-1.5">
                <span className="text-gray-600 text-xs">스티커:</span>
                <select
                  value={gbSticker}
                  onChange={(e) => setGbSticker(e.target.value as GuestbookEntry['sticker'])}
                  className="p-1.5 border border-gray-300 rounded-xs bg-white text-xs outline-none"
                >
                  <option value="heart">💖 하트</option>
                  <option value="acorn">🌰 도토리</option>
                  <option value="camera">📷 카메라</option>
                  <option value="coffee">☕ 커피</option>
                  <option value="star">⭐ 황금별</option>
                  <option value="smile">😊 스마일</option>
                </select>
              </div>

              {/* Secret Post Checkbox */}
              <label className="flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={gbIsSecret}
                  onChange={(e) => setGbIsSecret(e.target.checked)}
                  className="rounded-xs"
                />
                <span>비밀글</span>
              </label>
            </div>

            <textarea
              rows={3}
              placeholder="방명록을 남겨주세요 (도토리 선물도 함께 보낼 수 있습니다)"
              value={gbContent}
              onChange={(e) => setGbContent(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-xs text-xs outline-none focus:border-[#ff7e36]"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-gray-500">
                {gbAcorns > 0 && (
                  <span className="text-[#ea580c] font-bold">
                    🌰 작성 완료 시 보유 도토리에서 {gbAcorns}개가 선물됩니다.
                  </span>
                )}
              </span>
              <button
                type="submit"
                className="px-4 py-2 bg-[#ff7e36] hover:bg-[#ea580c] text-white rounded-xs font-bold text-xs shadow-2xs cursor-pointer"
              >
                {gbAcorns > 0 ? `방명록 등록 (🌰 ${gbAcorns}개 선물)` : '방명록 남기기'}
              </button>
            </div>
          </form>

          {/* Guestbook Entries */}
          <div className="flex flex-col gap-2.5">
            {guestbookEntries.map((gb, idx) => {
              const fictional = isFictionalAuthor(gb.authorName, gb.authorHompyId, gb.isFictional);
              return (
                <div key={gb.id} className="bg-white border border-[#cbd5e1] rounded-xs p-3 text-xs flex flex-col gap-2 shadow-xs">
                  {/* Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-gray-400 font-bold">No. {guestbookEntries.length - idx}</span>
                      <span className="font-bold text-gray-900">{gb.authorName}</span>
                      {fictional && (
                        <span className="text-xs font-bold text-[#be185d]">· 가상 인물</span>
                      )}
                      <span className="text-xs text-gray-600">· {stickerIcons[gb.sticker] || '💖'}</span>
                      {gb.giftAcorns && gb.giftAcorns > 0 && (
                        <span className="text-[#ea580c] font-bold text-xs">
                          · 🌰 도토리 {gb.giftAcorns}개 선물
                        </span>
                      )}
                      {gb.isSecret && (
                        <span className="text-gray-500 text-xs font-semibold">
                          · 🔒 비밀글
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs text-gray-400">{gb.createdAt}</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteGuestbookEntry(gb.id);
                          audio.playClickSound();
                        }}
                        className="text-gray-500 hover:text-red-500 text-xs cursor-pointer"
                      >
                        삭제
                      </button>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="text-gray-700 whitespace-pre-wrap leading-relaxed text-xs">
                    {gb.isSecret ? (
                      <span className="text-gray-500 italic">🔒 홈 주인과 작성자만 볼 수 있는 비밀 방명록입니다: "{gb.content}"</span>
                    ) : (
                      gb.content
                    )}
                  </div>
                </div>
              );
            })}

            {guestbookEntries.length === 0 && (
              <div className="p-8 text-center bg-white border border-dashed border-gray-300 text-gray-500 text-xs">
                아직 방명록이 없습니다. 첫 방명록의 주인공이 되어보세요!
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
