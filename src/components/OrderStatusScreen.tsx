import { useState } from 'react';
import {
  Bike,
  Check,
  Crosshair,
  Flag,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { DeliveryParty } from '../types/delivery';
import { formatKrw } from '../services/deliveryParties';

interface OrderStatusScreenProps {
  activeParty: DeliveryParty | null;
  allParties: DeliveryParty[];
  onSelectPartyForStatus: (party: DeliveryParty) => void;
  onGoHome: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'other' | 'me';
  author: string;
  text: string;
}

const INITIAL_RIDER_CHATS: ChatMessage[] = [
  {
    id: 'r1',
    sender: 'other',
    author: '배달 라이더님',
    text: '인하대 후문 출발했습니다. 지정하신 수령지 벤치 쪽으로 갈게요!',
  },
  {
    id: 'r2',
    sender: 'me',
    author: '나',
    text: '감사합니다, 7호관 계단 앞에 나와 있어요!',
  },
];

const INITIAL_PARTY_CHATS: ChatMessage[] = [
  {
    id: 'p1',
    sender: 'other',
    author: '파티장 학우',
    text: '주문 접수 완료됐어요! 음식 도착하면 여기서 바로 알려드릴게요 :)',
  },
  {
    id: 'p2',
    sender: 'me',
    author: '나',
    text: '좋아요! 3분 전에 수령지 도착해 있을게요.',
  },
];

export function OrderStatusScreen({
  activeParty,
  allParties,
  onSelectPartyForStatus,
  onGoHome,
}: OrderStatusScreenProps) {
  const displayParty = activeParty ?? allParties[0] ?? null;

  const [stepIndex, setStepIndex] = useState<number>(2); // 0: 접수, 1: 조리중, 2: 캠퍼스 이동, 3: 도착
  const [chatTab, setChatTab] = useState<'rider' | 'party'>('rider');
  const [riderChats, setRiderChats] = useState<ChatMessage[]>(INITIAL_RIDER_CHATS);
  const [partyChats, setPartyChats] = useState<ChatMessage[]>(INITIAL_PARTY_CHATS);
  const [messageInput, setMessageInput] = useState('');
  const [spotNote, setSpotNote] = useState('7호관 계단 앞 검정 패딩');
  const [editingSpot, setEditingSpot] = useState(false);
  const [callNotice, setCallNotice] = useState(false);

  const pickupZone = displayParty?.pickup_zone || '7호관·종합관 앞';
  const shortZone = pickupZone.split('·')[0];

  const steps = [
    { label: '주문 접수', eta: '약 22분 남음' },
    { label: '조리 중', eta: '약 17분 남음' },
    { label: '캠퍼스 이동', eta: '약 11분 남음' },
    { label: `${shortZone} 도착`, eta: '수령 대기중' },
  ];

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const msg: ChatMessage = {
      id: String(Date.now()),
      sender: 'me',
      author: '나',
      text: clean,
    };
    if (chatTab === 'rider') {
      setRiderChats((prev) => [...prev, msg]);
    } else {
      setPartyChats((prev) => [...prev, msg]);
    }
    setMessageInput('');
  };

  if (!displayParty) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-orange-50 text-[#FF5733] flex items-center justify-center mx-auto">
          <Bike size={28} />
        </div>
        <h2 className="text-lg font-extrabold text-slate-900">
          진행 중인 주문 현황이 없습니다
        </h2>
        <p className="text-xs text-slate-500">
          홈 피드에서 N빵 공구 방에 합류하거나 새 파티를 만들어 실시간 위치를 확인하세요.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="px-5 py-3 rounded-2xl bg-[#FF5733] text-white text-xs font-bold"
        >
          공구 방 둘러보기
        </button>
      </div>
    );
  }

  const currentChats = chatTab === 'rider' ? riderChats : partyChats;

  return (
    <div className="space-y-4 pb-8">
      {/* Dark Navy Top Status Header */}
      <div className="bg-[#1C2536] text-white rounded-3xl p-5 sm:p-6 space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 bg-[#FF5733] text-white text-xs font-bold px-3 py-1 rounded-full">
            <Bike size={13} />
            <span>{stepIndex === 3 ? '수령지 도착 완료' : '캠퍼스 이동 중'}</span>
          </span>
          <span className="text-xs font-semibold text-slate-400 tabular-nums">
            주문번호 #IH-{String(displayParty.id).slice(-4).padStart(4, '2409')}
          </span>
        </div>

        <div>
          <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight">
            {stepIndex === 3 ? `${shortZone} 앞에 도착했습니다` : `도착까지 ${steps[stepIndex].eta}`}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 flex items-center gap-1.5 flex-wrap">
            <MapPin size={14} className="text-[#FF5733] shrink-0" />
            <span>
              {pickupZone} 수령 · {displayParty.store_name} ({formatKrw(displayParty.delivery_fee_krw)} N빵) · 파티원 3명 전원 알림 ON
            </span>
          </p>
        </div>

        {/* Switch active room if multiple parties exist */}
        {allParties.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
            {allParties.slice(0, 4).map((p) => (
              <button
                key={`switch-${String(p.id)}`}
                type="button"
                onClick={() => onSelectPartyForStatus(p)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 transition-colors ${
                  String(p.id) === String(displayParty.id)
                    ? 'bg-white text-slate-900'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                }`}
              >
                {p.store_name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 4-Step Progress Stepper */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5">
        <div className="grid grid-cols-4 gap-2">
          {steps.map((step, idx) => {
            const done = idx < stepIndex;
            const active = idx === stepIndex;
            return (
              <button
                key={step.label}
                type="button"
                onClick={() => setStepIndex(idx)}
                className="flex flex-col items-center gap-2 group"
              >
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                    done
                      ? 'bg-emerald-50 text-emerald-600'
                      : active
                      ? 'bg-[#FF5733] text-white shadow-[0_4px_12px_rgba(255,87,51,0.3)]'
                      : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'
                  }`}
                >
                  {done ? (
                    <Check size={18} strokeWidth={2.6} />
                  ) : active ? (
                    <Bike size={18} strokeWidth={2.2} />
                  ) : (
                    <Flag size={16} />
                  )}
                </div>
                <span
                  className={`text-[11px] sm:text-xs font-bold text-center ${
                    active
                      ? 'text-[#C2410C]'
                      : done
                      ? 'text-slate-900'
                      : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Column Grid for Campus Route + Live Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Campus Route & Exact Spot Sharing */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">교내 수령 위치</h2>
            <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-full">
              공유 중
            </span>
          </div>

          {/* Illustrated Campus Route Map */}
          <div className="relative rounded-2xl bg-[#F8FAFC] border border-slate-200/70 p-4 h-44 overflow-hidden">
            <svg
              viewBox="0 0 360 150"
              className="w-full h-full"
              aria-label="인하공전 캠퍼스 배송 경로"
            >
              {/* Soft base route */}
              <path
                d="M 35 120 Q 140 112 205 68 T 310 42"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="9"
                strokeLinecap="round"
              />
              {/* Active orange dashed path */}
              <path
                d="M 35 120 Q 140 112 205 68 T 255 52"
                fill="none"
                stroke="#FF5733"
                strokeWidth="3.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />
            </svg>

            {/* Campus landmarks */}
            <div className="absolute left-5 top-4 bg-white border border-slate-200/90 rounded-xl px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-xs">
              인하대 후문
            </div>
            <div className="absolute left-[44%] top-4 bg-white border border-slate-200/90 rounded-xl px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-xs">
              도서관
            </div>
            <div className="absolute right-4 bottom-4 bg-white border-2 border-slate-800 rounded-xl px-3 py-1.5 text-[11px] font-extrabold text-slate-900 shadow-xs">
              {pickupZone}
            </div>

            {/* Rider icon marker */}
            <div
              className="absolute transition-all duration-500"
              style={{
                left: stepIndex === 0 ? '14%' : stepIndex === 1 ? '32%' : stepIndex === 2 ? '46%' : '70%',
                top: stepIndex === 0 ? '62%' : stepIndex === 1 ? '50%' : stepIndex === 2 ? '42%' : '26%',
              }}
            >
              <div className="w-8 h-8 rounded-full bg-[#FF5733] text-white flex items-center justify-center shadow-md ring-4 ring-white">
                <Bike size={15} />
              </div>
            </div>

            {/* Destination pin */}
            <div className="absolute right-[18%] top-[20%] w-8 h-8 rounded-full bg-[#1C2536] text-white flex items-center justify-center shadow-md ring-2 ring-white">
              <MapPin size={15} />
            </div>
          </div>

          {/* Exact Location Note */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 shrink-0">
              <Crosshair size={15} className="text-[#FF5733]" />
              <span>내 정확한 위치 공유하기</span>
            </div>
            {editingSpot ? (
              <div className="flex items-center gap-1.5 flex-1 justify-end">
                <input
                  type="text"
                  value={spotNote}
                  onChange={(e) => setSpotNote(e.target.value)}
                  className="w-full max-w-[170px] h-8 px-2.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 outline-none focus:border-[#FF5733]"
                />
                <button
                  type="button"
                  onClick={() => setEditingSpot(false)}
                  className="px-2.5 h-8 rounded-lg bg-[#1C2536] text-white text-[11px] font-bold"
                >
                  저장
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setEditingSpot(true)}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 truncate"
              >
                {spotNote}
              </button>
            )}
          </div>
        </div>

        {/* Live Chat Panel */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 flex flex-col justify-between gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-2xl flex-1">
              <button
                type="button"
                onClick={() => setChatTab('rider')}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                  chatTab === 'rider'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                라이더 1:1 채팅
              </button>
              <button
                type="button"
                onClick={() => setChatTab('party')}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                  chatTab === 'party'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                N빵 파티원 채팅(3)
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCallNotice((prev) => !prev)}
              aria-label="안심번호 통화"
              className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 shrink-0"
            >
              <Phone size={16} />
            </button>
          </div>

          {callNotice && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 flex items-center justify-between">
              <span>안심번호 연결 준비됨: 050-4102-8829</span>
              <button
                type="button"
                onClick={() => setCallNotice(false)}
                className="text-[11px] font-bold text-slate-400"
              >
                닫기
              </button>
            </div>
          )}

          {/* Chat Bubbles */}
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {currentChats.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                    msg.sender === 'me'
                      ? 'bg-[#1C2536] text-white rounded-br-sm'
                      : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Reply Chips */}
          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100">
            {[
              `${shortZone} 앞 도착했어요`,
              '조금만 기다려주세요',
              '수령 완료!',
            ].map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => {
                  sendMessage(quick);
                  if (quick === '수령 완료!') {
                    setStepIndex(3);
                  }
                }}
                className="px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 transition-colors"
              >
                {quick}
              </button>
            ))}
          </div>

          {/* Custom Message Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(messageInput);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="라이더 또는 파티원에게 메시지 보내기..."
              className="flex-1 h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 outline-none focus:border-[#FF5733] focus:bg-white"
            />
            <button
              type="submit"
              aria-label="메시지 전송"
              className="w-10 h-10 rounded-xl bg-[#FF5733] hover:bg-[#E84722] text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
