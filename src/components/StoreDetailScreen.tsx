import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Plus,
  Minus,
  Star,
  Award,
} from 'lucide-react';
import { DeliveryParty, PICKUP_ZONES, PickupZone } from '../types/delivery';
import { estimateSoloDeliveryFee, formatKrw } from '../services/deliveryParties';
import { FoodImage } from './FoodImage';

interface StoreDetailScreenProps {
  party: DeliveryParty;
  allParties: DeliveryParty[];
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBack: () => void;
  onJoinOrder: (party: DeliveryParty, selectedZone: PickupZone, quantity: number) => void;
  onCreatePartyForStore: (party: DeliveryParty, selectedZone: PickupZone) => void;
}

export function StoreDetailScreen({
  party,
  allParties,
  isFavorite,
  onToggleFavorite,
  onBack,
  onJoinOrder,
  onCreatePartyForStore,
}: StoreDetailScreenProps) {
  const initialZone = PICKUP_ZONES.includes(party.pickup_zone as PickupZone)
    ? (party.pickup_zone as PickupZone)
    : '7호관·종합관 앞';

  const [selectedZone, setSelectedZone] = useState<PickupZone>(initialZone);
  const [activeTab, setActiveTab] = useState<'popular' | 'all' | 'reviews'>('popular');
  const [quantities, setQuantities] = useState<Record<string, number>>({
    main: 1,
    side: 0,
  });

  const soloFee = estimateSoloDeliveryFee(party.delivery_fee_krw);
  const savedFee = Math.max(0, soloFee - party.delivery_fee_krw);
  const minOrderThreshold = 15000;

  const menuItems = useMemo(
    () => [
      {
        key: 'main',
        badge: `${selectedZone.split('·')[0]} 인기 1위`,
        name: party.menu_title,
        price: party.price_krw,
        imageUrl: party.image_url,
      },
      {
        key: 'side',
        badge: '학우 추천 추가 메뉴',
        name: `${party.store_name} 1인 세트 업그레이드`,
        price: Math.max(3500, Math.round(party.price_krw * 0.45)),
        imageUrl: party.image_url,
      },
    ],
    [party, selectedZone],
  );

  const myMenuTotal =
    quantities.main * menuItems[0].price + quantities.side * menuItems[1].price;
  const totalCount = quantities.main + quantities.side;
  const partnerAmount = 9000;
  const combinedAmount = myMenuTotal + partnerAmount;
  const progressPct = Math.min(100, Math.round((combinedAmount / minOrderThreshold) * 100));

  const zoneWaitingCount = (zone: PickupZone) =>
    allParties.filter((p) => p.pickup_zone === zone).length;

  return (
    <div className="space-y-4 pb-24">
      {/* Top Hero Header */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80">
        <div className="h-44 sm:h-56 w-full relative">
          <FoodImage
            src={party.image_url}
            alt={party.store_name}
            className="w-full h-full"
            iconSize={36}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
        </div>

        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm text-slate-900 flex items-center justify-center shadow-sm hover:bg-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>

          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label="매장 찜하기"
            className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition-colors"
          >
            <Heart
              size={18}
              className={isFavorite ? 'text-[#FF5733]' : 'text-slate-600'}
              fill={isFavorite ? '#FF5733' : 'none'}
            />
          </button>
        </div>

        <div className="bg-white p-5 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center bg-[#1C2536] text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
              N빵 가능 · 1인 주문 환영
            </span>
            <span className="text-xs font-semibold text-slate-500">
              방장 {party.host_name}
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {party.store_name}
          </h1>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1 text-slate-900 font-bold">
              <Star size={14} className="text-amber-400" fill="#FBBF24" />
              4.9 (학우 리뷰 142)
            </span>
            <span aria-hidden="true">·</span>
            <span>예상 도착 22~28분</span>
          </div>
        </div>
      </div>

      {/* Main 2-column responsive content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 space-y-4">
          {/* 교내 수령지 선택 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">교내 수령지 선택</h2>
              <span className="text-xs font-medium text-slate-400">인하공전 캠퍼스</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {PICKUP_ZONES.map((zone) => {
                const active = selectedZone === zone;
                const count = zoneWaitingCount(zone);
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => setSelectedZone(zone)}
                    className={`px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all inline-flex items-center gap-2 ${
                      active
                        ? 'bg-white border-2 border-slate-900 text-slate-900 shadow-xs'
                        : 'bg-slate-50 border border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span>{zone}</span>
                    {count > 0 && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          active
                            ? 'bg-orange-50 text-[#C2410C]'
                            : 'bg-slate-200/70 text-slate-600'
                        }`}
                      >
                        파티 {count}개 대기중
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 배달비 절약 & 최소주문 달성 카드 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-full">
                <CheckCircle2 size={14} />
                배달비 {formatKrw(savedFee)} 절약 확정
              </span>
              <span className="text-xs font-extrabold text-emerald-700 tabular-nums">
                {progressPct}% 돌파
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <p className="text-xs text-slate-600 leading-relaxed tabular-nums">
              내 메뉴 <strong className="text-slate-900">{formatKrw(myMenuTotal)}</strong> + 학우{' '}
              <strong className="text-slate-900">{formatKrw(partnerAmount)}</strong> ={' '}
              <strong className="text-emerald-600">{formatKrw(combinedAmount)}</strong> (최소주문{' '}
              {formatKrw(minOrderThreshold)}{' '}
              {combinedAmount >= minOrderThreshold ? '돌파!' : '달성 중'})
            </p>
          </div>
        </div>

        {/* Right Column: Tabs + Review + Menus */}
        <div className="lg:col-span-7 space-y-3">
          {/* Tabs */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="grid grid-cols-3 border-b border-slate-100">
              {[
                { id: 'popular', label: '인기 메뉴' },
                { id: 'all', label: '전체 메뉴' },
                { id: 'reviews', label: '학우 리뷰 142' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as 'popular' | 'all' | 'reviews')}
                  className={`py-3.5 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
                    activeTab === t.id
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Review Callout */}
            <div className="p-4 bg-slate-50/70 flex items-start gap-2.5">
              <Award size={16} className="text-[#C2410C] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-900">컴퓨터정보과 24학번 학우 리뷰</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  &ldquo;{selectedZone.split('·')[0]} 23분 컷 도착, 따뜻하고 양 많아요&rdquo;
                </p>
              </div>
            </div>
          </div>

          {activeTab === 'reviews' ? (
            <div className="space-y-2.5">
              {[
                {
                  author: '기계공학과 23학번',
                  zone: selectedZone,
                  text: '공강 시간 30분 남았는데 딱 맞춰서 7호관 앞에 도착했어요. N빵으로 배달비 천원만 냈습니다!',
                },
                {
                  author: '항공경영과 24학번',
                  zone: '도서관 앞',
                  text: '혼자 먹기 딱 좋은 1인분 구성이라 자취생이나 기숙사생에게 최고입니다.',
                },
              ].map((rev, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{rev.author}</span>
                    <span className="text-slate-400">{rev.zone} 수령</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.text}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2.5">
              {menuItems.map((item) => {
                const qty = quantities[item.key] ?? 0;
                return (
                  <div
                    key={item.key}
                    className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex items-center gap-3.5"
                  >
                    <FoodImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-20 h-20 rounded-2xl"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="inline-block bg-orange-50 text-[#C2410C] text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-1 truncate">
                        {item.name}
                      </h3>
                      <p className="text-sm font-bold text-slate-900 mt-1 tabular-nums">
                        {formatKrw(item.price)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {qty > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setQuantities((prev) => ({
                                ...prev,
                                [item.key]: Math.max(0, (prev[item.key] ?? 0) - 1),
                              }))
                            }
                            aria-label="수량 감소"
                            className="w-8 h-8 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-5 text-center text-xs font-extrabold tabular-nums">
                            {qty}
                          </span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setQuantities((prev) => ({
                            ...prev,
                            [item.key]: (prev[item.key] ?? 0) + 1,
                          }))
                        }
                        aria-label="수량 추가"
                        className="w-9 h-9 rounded-full bg-orange-50 hover:bg-orange-100 text-[#FF5733] flex items-center justify-center transition-colors"
                      >
                        <Plus size={16} strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => onCreatePartyForStore(party, selectedZone)}
                className="w-full py-3.5 rounded-2xl border border-dashed border-slate-300 bg-white hover:border-[#FF5733] hover:text-[#FF5733] text-xs font-bold text-slate-600 transition-colors"
              >
                + 이 매장으로 내가 직접 새 N빵 공구방 만들기
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Checkout CTA */}
      <div className="fixed bottom-16 md:bottom-0 left-0 right-0 z-30 p-3 sm:p-4 bg-gradient-to-t from-[#F6F7F9] via-[#F6F7F9]/95 to-transparent pointer-events-none">
        <div className="max-w-3xl mx-auto pointer-events-auto">
          <button
            type="button"
            disabled={totalCount === 0}
            onClick={() => onJoinOrder(party, selectedZone, Math.max(1, totalCount))}
            className="w-full h-13 sm:h-14 rounded-2xl bg-[#FF5733] hover:bg-[#E84722] disabled:bg-slate-300 text-white font-extrabold text-sm sm:text-[15px] shadow-[0_8px_24px_rgba(255,87,51,0.3)] active:scale-[0.99] transition-all tabular-nums"
          >
            {totalCount === 0
              ? '메뉴를 담아주세요'
              : `장바구니 보기 · ${totalCount}개 ${formatKrw(myMenuTotal)} (N빵 시 총 ${formatKrw(
                  myMenuTotal + party.delivery_fee_krw,
                )})`}
          </button>
        </div>
      </div>
    </div>
  );
}
