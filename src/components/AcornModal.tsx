import React, { useState } from 'react';
import { AcornTransaction, UserHompy } from '../types';
import { isFictionalAuthor } from '../data/defaultData';
import { audio } from '../utils/audio';

interface AcornModalProps {
  isOpen: boolean;
  onClose: () => void;
  userAcorns: number;
  transactions: AcornTransaction[];
  onEarnAcorns: (amount: number, reason: string) => void;
  onGiftAcorns: (amount: number, recipientId: string) => void;
  neighbors: UserHompy[];
  currentHompyId: string;
}

export const AcornModal: React.FC<AcornModalProps> = ({
  isOpen,
  onClose,
  userAcorns,
  transactions,
  onEarnAcorns,
  onGiftAcorns,
  neighbors,
  currentHompyId
}) => {
  const [activeTab, setActiveTab] = useState<'recharge' | 'gift' | 'history'>('recharge');
  const [giftRecipient, setGiftRecipient] = useState<string>(
    currentHompyId !== 'user_me' ? currentHompyId : (neighbors.find((n) => n.id !== 'user_me')?.id || 'user_hara')
  );
  const [giftAmount, setGiftAmount] = useState<number>(5);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const showFeedback = (msg: string) => {
    setFeedback(msg);
  };

  const handleAttendance = () => {
    audio.playGiftFanfare();
    onEarnAcorns(10, '매일 출석체크 보너스 도토리');
    showFeedback('출석체크 완료! 도토리 10개가 적립되었습니다.');
  };

  const handleQuiz = (choice: string) => {
    if (quizAnswered) return;
    if (choice === 'Y') {
      audio.playGiftFanfare();
      onEarnAcorns(5, '2000s 추억 퀴즈 정답 보너스');
      setQuizAnswered(true);
      showFeedback('정답입니다! 프리스타일의 Y! 도토리 5개가 적립되었습니다.');
    } else {
      audio.playClickSound();
      showFeedback('아쉽게도 오답입니다! 다시 선택해 보세요.');
    }
  };

  const handleRechargePack = (amount: number, label: string) => {
    audio.playAcornSound();
    onEarnAcorns(amount, `${label} 충전`);
    showFeedback(`도토리 ${amount}개가 무료 충전되었습니다.`);
  };

  const handleSendGift = () => {
    if (userAcorns < giftAmount) {
      showFeedback('보유한 도토리가 부족합니다. 먼저 도토리를 충전해 주세요.');
      return;
    }
    const recipient = neighbors.find((n) => n.id === giftRecipient);
    audio.playGiftFanfare();
    onGiftAcorns(giftAmount, giftRecipient);
    showFeedback(`${recipient?.ownerName || '친구'}님에게 도토리 ${giftAmount}개를 선물했습니다.`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-3 font-pixel">
      <div className="bg-white border-2 border-[#b45309] rounded-xs shadow-2xl max-w-lg w-full flex flex-col overflow-hidden text-xs">
        {/* Modal Title Bar */}
        <div className="bg-gradient-to-r from-[#d97706] to-[#b45309] text-white px-3 py-2 flex items-center justify-between font-bold">
          <div className="flex items-center gap-1.5">
            <span className="text-base">🌰</span>
            <span className="text-sm">팬 메이드 도토리 충전소 & 선물함</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="hover:bg-black/20 px-2 py-0.5 rounded cursor-pointer text-sm font-bold"
          >
            ✕
          </button>
        </div>

        {/* Current Balance Bar */}
        <div className="bg-[#fffbeb] border-b border-[#fde68a] p-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs text-gray-600 font-semibold">내 보유 도토리 (체험용 무료)</div>
            <div className="text-lg font-bold text-[#b45309] flex items-center gap-1">
              <span>🌰</span>
              <span>{userAcorns}개</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAttendance}
            className="px-3 py-1.5 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold rounded-xs cursor-pointer shadow-xs text-xs"
          >
            📅 출석체크 (+10개)
          </button>
        </div>

        {feedback && (
          <div className="px-3 py-2 bg-[#fff7ed] border-b border-[#fed7aa] text-[#9a3412] text-xs font-bold">
            {feedback}
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center border-b border-gray-200 bg-[#f8fafc] text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('recharge')}
            className={`flex-1 py-2 text-center font-bold cursor-pointer transition-colors ${
              activeTab === 'recharge'
                ? 'bg-white text-[#b45309] border-b-2 border-[#b45309]'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            🌰 무료 충전
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('gift')}
            className={`flex-1 py-2 text-center font-bold cursor-pointer transition-colors ${
              activeTab === 'gift'
                ? 'bg-white text-[#b45309] border-b-2 border-[#b45309]'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            🎁 도토리 선물
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 text-center font-bold cursor-pointer transition-colors ${
              activeTab === 'history'
                ? 'bg-white text-[#b45309] border-b-2 border-[#b45309]'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            📜 내역 ({transactions.length})
          </button>
        </div>

        {/* Body Content */}
        <div className="p-4 flex-1 overflow-y-auto max-h-[360px] bg-[#fcfcfc]">
          {/* TAB 1: RECHARGE */}
          {activeTab === 'recharge' && (
            <div className="flex flex-col gap-3">
              {/* Quiz Mission */}
              <div className="bg-[#fff7ed] border border-[#ffedd5] p-2.5 rounded-xs">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-bold text-[#c2410c]">🎯 2000년대 추억의 퀴즈 미션</span>
                  <span className="text-xs text-[#ea580c] font-bold">도토리 +5개</span>
                </div>
                <p className="text-xs text-gray-700 mb-2 leading-relaxed">
                  Q. 2004년 미니홈피 BGM 인기곡으로 손꼽히는 프리스타일의 대표곡은?
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['Y', '눈의 꽃', '체념', '응급실'].map((choice) => (
                    <button
                      type="button"
                      key={choice}
                      disabled={quizAnswered}
                      onClick={() => handleQuiz(choice)}
                      className={`px-3 py-1.5 border rounded-xs cursor-pointer font-bold text-xs ${
                        quizAnswered
                          ? 'bg-gray-100 text-gray-400 border-gray-200'
                          : 'bg-white hover:bg-orange-50 text-gray-700 border-orange-200'
                      }`}
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              </div>

              {/* Free Recharge Packs */}
              <div className="flex flex-col gap-2">
                <div className="font-bold text-gray-700 text-xs">도토리 즉시 무료 충전팩</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { amount: 10, label: '한 주머니 (10개)' },
                    { amount: 30, label: '도토리 상자 (30개)' },
                    { amount: 50, label: '도토리 포대 (50개)' },
                    { amount: 100, label: '대왕 도토리 (100개)' }
                  ].map((pack) => (
                    <div
                      key={pack.amount}
                      className="border border-gray-200 bg-white p-2.5 rounded-xs flex items-center justify-between hover:border-orange-300 transition-colors"
                    >
                      <div>
                        <div className="font-bold text-gray-800 flex items-center gap-1 text-xs">
                          <span>🌰</span>
                          <span>{pack.amount}개</span>
                        </div>
                        <div className="text-xs text-gray-500">{pack.label}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRechargePack(pack.amount, pack.label)}
                        className="px-2.5 py-1.5 bg-[#ff7e36] hover:bg-[#ea580c] text-white text-xs font-bold rounded-xs cursor-pointer"
                      >
                        충전
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-xs text-gray-600 bg-gray-100 p-2.5 rounded-xs border border-gray-200 leading-relaxed">
                <b>도토리 사용처:</b> 쥬크박스 BGM 구매, 마이룸 레어 가구 해금, 일촌평·방명록 선물에 사용할 수 있습니다. (실제 결제 없음)
              </div>
            </div>
          )}

          {/* TAB 2: GIFT */}
          {activeTab === 'gift' && (
            <div className="flex flex-col gap-3">
              <div className="bg-[#fffaf5] border border-[#fed7aa] p-3 rounded-xs flex flex-col gap-2.5">
                <span className="font-bold text-[#c2410c] text-xs">🎁 이웃 친구에게 도토리 선물하기</span>
                <p className="text-xs text-gray-600 leading-relaxed">
                  도토리를 선물하면 이웃(시연용 가상 인물)의 방명록에 선물 메시지가 기록됩니다.
                </p>

                {/* Recipient Selector */}
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">선물 받을 친구</label>
                  <select
                    value={giftRecipient}
                    onChange={(e) => setGiftRecipient(e.target.value)}
                    className="w-full p-1.5 border border-gray-300 rounded-xs bg-white outline-none text-xs"
                  >
                    {neighbors.map((n) => {
                      const fictional = n.id !== 'user_me' && isFictionalAuthor(n.ownerName, n.id, n.isFictional);
                      return (
                        <option key={n.id} value={n.id}>
                          {n.ownerName}{fictional ? ' [가상 인물]' : ''} ({n.hompyTitle})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Amount Selector */}
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">선물할 도토리 개수</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 3, 5, 10, 20].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setGiftAmount(amt)}
                        className={`flex-1 py-1.5 border rounded-xs font-bold cursor-pointer text-xs ${
                          giftAmount === amt
                            ? 'bg-[#ea580c] text-white border-[#ea580c]'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-orange-50'
                        }`}
                      >
                        🌰 {amt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#fed7aa]">
                  <span className="text-xs text-gray-600">
                    선물 후 잔액: <b className="text-[#ea580c]">{Math.max(0, userAcorns - giftAmount)}</b>개
                  </span>
                  <button
                    type="button"
                    onClick={handleSendGift}
                    className="px-4 py-1.5 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold rounded-xs cursor-pointer shadow-xs text-xs"
                  >
                    도토리 {giftAmount}개 선물 보내기
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: HISTORY */}
          {activeTab === 'history' && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-gray-700 pb-1 border-b border-gray-200">
                <span>내역</span>
                <span>수량 / 일시</span>
              </div>

              <div className="flex flex-col divide-y divide-gray-100 max-h-[260px] overflow-y-auto">
                {transactions.map((tx) => (
                  <div key={tx.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="text-sm">
                        {tx.type === 'earn'
                          ? '📥'
                          : tx.type === 'gift_receive'
                          ? '🎁'
                          : tx.type === 'gift_send'
                          ? '💌'
                          : '🛒'}
                      </span>
                      <span className="text-gray-800 truncate">{tx.description}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`font-bold ${
                          tx.amount > 0 ? 'text-[#16a34a]' : 'text-[#dc2626]'
                        }`}
                      >
                        {tx.amount > 0 ? `+${tx.amount}` : tx.amount}개
                      </span>
                      <div className="text-xs text-gray-400">{tx.date}</div>
                    </div>
                  </div>
                ))}

                {transactions.length === 0 && (
                  <div className="p-6 text-center text-gray-500 text-xs">아직 도토리 거래 내역이 없습니다.</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-[#f1f5f9] px-4 py-2 border-t border-gray-200 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-xs cursor-pointer text-xs"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
