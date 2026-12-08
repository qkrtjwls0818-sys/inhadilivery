import { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Clock,
  Heart,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Users,
  Utensils,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import {
  DeliveryParty,
  PARTY_CATEGORIES,
  PICKUP_ZONES,
  PartyCategory,
  PickupZone,
} from '../types/delivery';
import { estimateSoloDeliveryFee, formatKrw } from '../services/deliveryParties';
import { FoodImage } from './FoodImage';

interface HomeScreenProps {
  parties: DeliveryParty[];
  loading: boolean;
  fetchError: string | null;
  selectedZone: PickupZone | '전체';
  onSelectZone: (zone: PickupZone | '전체') => void;
  selectedCategory: PartyCategory | '전체';
  onSelectCategory: (cat: PartyCategory | '전체') => void;
  favoriteIds: Set<string>;
  onToggleFavorite: (id: string | number) => void;
  onSelectParty: (party: DeliveryParty) => void;
  onOpenCreateParty: () => void;
  onRefresh: () => void;
  recentRealtimeNotice: string | null;
  onClearRealtimeNotice: () => void;
}

const CATEGORY_ICON_MAP: Record<
  PartyCategory,
  { icon: typeof Utensils; bg: string; fg: string; shortLines: [string, string?] }
> = {
  '인하대 후문 맛집': {
    icon: Utensils,
    bg: 'bg-orange-50',
    fg: 'text-[#FF5733]',
    shortLines: ['인하대 후문', '맛집'],
  },
  '1인분·소액 배달': {
    icon: UtensilsCrossed,
    bg: 'bg-slate-100',
    fg: 'text-slate-700',
    shortLines: ['1인분·소액', '배달'],
  },
  '공강 30분 컷': {
    icon: Zap,
    bg: 'bg-amber-50',
    fg: 'text-amber-600',
    shortLines: ['공강 30분 컷'],
  },
  '배달비 N빵 공구': {
    icon: Users,
    bg: 'bg-emerald-50',
    fg: 'text-emerald-600',
    shortLines: ['배달비 N빵', '공구'],
  },
};

export function HomeScreen({
  parties,
  loading,
  fetchError,
  selectedZone,
  onSelectZone,
  selectedCategory,
  onSelectCategory,
  favoriteIds,
  onToggleFavorite,
  onSelectParty,
  onOpenCreateParty,
  onRefresh,
  recentRealtimeNotice,
  onClearRealtimeNotice,
}: HomeScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<'latest' | 'fee' | 'price'>('latest');
  const [zoneMenuOpen, setZoneMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const filteredParties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = parties.filter((item) => {
      const zoneOk = selectedZone === '전체' || item.pickup_zone === selectedZone;
      const catOk = selectedCategory === '전체' || item.category === selectedCategory;
      const searchOk =
        !q ||
        item.store_name.toLowerCase().includes(q) ||
        item.menu_title.toLowerCase().includes(q) ||
        item.host_name.toLowerCase().includes(q) ||
        item.pickup_zone.toLowerCase().includes(q);
      return zoneOk && catOk && searchOk;
    });

    if (sortMode === 'fee') {
      return [...list].sort((a, b) => a.delivery_fee_krw - b.delivery_fee_krw);
    }
    if (sortMode === 'price') {
      return [...list].sort((a, b) => a.price_krw - b.price_krw);
    }
    return list;
  }, [parties, searchQuery, selectedZone, selectedCategory, sortMode]);

  const urgentRooms = useMemo(() => {
    return filteredParties.slice(0, 6);
  }, [filteredParties]);

  return (
    <div className="space-y-5 pb-4">
      {/* Top Location Bar + Notification Bell */}
      <div className="flex items-center justify-between gap-3 relative">
        <div className="relative">
          <button
            type="button"
            onClick={() => setZoneMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-full px-3.5 py-2 text-sm font-bold text-slate-900 shadow-xs transition-colors min-h-[40px]"
          >
            <MapPin size={15} className="text-[#FF5733] shrink-0" fill="#FF5733" fillOpacity={0.18} />
            <span className="truncate max-w-[180px]">
              {selectedZone === '전체' ? '캠퍼스 전체 구역' : selectedZone}
            </span>
            <ChevronDown size={15} className="text-slate-400 shrink-0" />
          </button>

          {zoneMenuOpen && (
            <div
              className="absolute left-0 top-12 z-40 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl p-1.5"
              role="menu"
            >
              <button
                type="button"
                onClick={() => {
                  onSelectZone('전체');
                  setZoneMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  selectedZone === '전체'
                    ? 'bg-[#FF5733]/10 text-[#FF5733]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                캠퍼스 전체 구역 보기
              </button>
              {PICKUP_ZONES.map((zone) => (
                <button
                  key={zone}
                  type="button"
                  onClick={() => {
                    onSelectZone(zone);
                    setZoneMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-between ${
                    selectedZone === zone
                      ? 'bg-[#FF5733]/10 text-[#FF5733]'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{zone}</span>
                  <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                    {parties.filter((p) => p.pickup_zone === zone).length}건
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCreateParty}
            className="hidden sm:inline-flex items-center gap-1.5 bg-[#FF5733] hover:bg-[#E84722] text-white text-xs font-bold px-3.5 py-2.5 rounded-full shadow-xs transition-colors"
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>N빵 파티 만들기</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              onClearRealtimeNotice();
            }}
            aria-label="실시간 알림"
            className="relative w-10 h-10 rounded-full bg-white border border-slate-200/90 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Bell size={18} />
            {(recentRealtimeNotice || parties.length > 0) && (
              <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#FF5733]" />
            )}
          </button>
        </div>

        {notifOpen && (
          <div className="absolute right-0 top-12 z-40 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-900">실시간 공구방 알림</p>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                className="text-[11px] font-semibold text-slate-400 hover:text-slate-700"
              >
                닫기
              </button>
            </div>
            {parties.slice(0, 3).map((p) => (
              <button
                key={String(p.id)}
                type="button"
                onClick={() => {
                  setNotifOpen(false);
                  onSelectParty(p);
                }}
                className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-orange-50/60 transition-colors"
              >
                <p className="text-xs font-bold text-slate-900 truncate">
                  {p.store_name} · {p.pickup_zone}
                </p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {p.host_name}님이 배달비 {formatKrw(p.delivery_fee_krw)} 공구를 열었어요
                </p>
              </button>
            ))}
            {parties.length === 0 && (
              <p className="text-xs text-slate-500 py-2">새로 등록된 공구방 알림이 없습니다.</p>
            )}
          </div>
        )}
      </div>

      {/* Realtime toast banner */}
      {recentRealtimeNotice && (
        <div className="flex items-center justify-between gap-3 bg-[#1C2536] text-white px-4 py-3 rounded-2xl shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles size={15} className="text-[#FF5733] shrink-0" />
            <p className="text-xs font-semibold truncate">{recentRealtimeNotice}</p>
          </div>
          <button
            type="button"
            onClick={onClearRealtimeNotice}
            className="text-[11px] font-bold text-slate-300 hover:text-white shrink-0"
          >
            확인
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="인하대 후문 마라탕, 덮밥, 1인분 검색"
          className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white border border-slate-200/90 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#FF5733] shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-colors"
        />
      </div>

      {/* 4 Category Quick Filters */}
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {PARTY_CATEGORIES.map((category) => {
          const cfg = CATEGORY_ICON_MAP[category];
          const IconComp = cfg.icon;
          const active = selectedCategory === category;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(active ? '전체' : category)}
              className={`flex flex-col items-center justify-center rounded-2xl py-3 px-1.5 border transition-all min-h-[88px] ${
                active
                  ? 'bg-white border-[#FF5733] ring-2 ring-[#FF5733]/15 shadow-sm'
                  : 'bg-white border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full ${cfg.bg} ${cfg.fg} flex items-center justify-center mb-2 shrink-0`}
              >
                <IconComp size={18} strokeWidth={2.1} />
              </div>
              <span className="text-[11px] sm:text-xs font-bold text-slate-800 leading-tight text-center">
                {cfg.shortLines[0]}
                {cfg.shortLines[1] && (
                  <>
                    <br />
                    {cfg.shortLines[1]}
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Error Alert if Supabase select failed */}
      {fetchError && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-red-700">공구방 데이터를 불러오는 중 오류가 발생했습니다</p>
            <p className="text-[11px] text-red-600 mt-0.5">{fetchError}</p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="px-3 py-1.5 rounded-xl bg-white border border-red-200 text-xs font-bold text-red-700 hover:bg-red-50 shrink-0"
          >
            다시 시도
          </button>
        </div>
      )}

      {/* Section 1: 지금 뜨는 N빵 공구 방 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-[17px] sm:text-lg font-extrabold text-slate-900 tracking-tight">
              지금 뜨는 N빵 공구 방
            </h2>
            {selectedCategory !== '전체' && (
              <button
                type="button"
                onClick={() => onSelectCategory('전체')}
                className="text-[11px] font-bold text-[#FF5733] bg-orange-50 px-2 py-0.5 rounded-full"
              >
                {selectedCategory} ×
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              className="text-xs font-bold text-[#C2410C] hover:text-[#FF5733] inline-flex items-center gap-1"
            >
              <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
              <span>실시간 모집중</span>
            </button>
          </div>
        </div>

        {loading && parties.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 animate-pulse space-y-3"
              >
                <div className="flex justify-between">
                  <div className="h-5 w-20 bg-slate-100 rounded-full" />
                  <div className="h-5 w-16 bg-slate-100 rounded-full" />
                </div>
                <div className="flex gap-3">
                  <div className="w-16 h-16 rounded-xl bg-slate-100" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 w-3/4 bg-slate-100 rounded" />
                    <div className="h-3 w-1/2 bg-slate-100 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : urgentRooms.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 text-center space-y-3">
            <p className="text-sm font-bold text-slate-800">
              {parties.length === 0
                ? '아직 등록된 N빵 공구 방이 없습니다'
                : '선택한 조건에 맞는 공구 방이 없습니다'}
            </p>
            <p className="text-xs text-slate-500">
              지금 첫 번째 배달비 N빵 공구 방을 열어 학우들과 배달비를 나눠보세요!
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              {(selectedZone !== '전체' || selectedCategory !== '전체' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectZone('전체');
                    onSelectCategory('전체');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
                >
                  필터 초기화
                </button>
              )}
              <button
                type="button"
                onClick={onOpenCreateParty}
                className="px-4 py-2.5 rounded-xl bg-[#FF5733] hover:bg-[#E84722] text-xs font-bold text-white shadow-xs"
              >
                + N빵 파티 만들기
              </button>
            </div>
          </div>
        ) : (
          <div className="flex lg:grid lg:grid-cols-3 gap-3 overflow-x-auto lg:overflow-visible no-scrollbar pb-1">
            {urgentRooms.map((party) => {
              const soloFee = estimateSoloDeliveryFee(party.delivery_fee_krw);
              return (
                <div
                  key={String(party.id)}
                  className="min-w-[285px] sm:min-w-[300px] lg:min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 flex flex-col justify-between gap-3.5"
                >
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 text-[11px] font-bold px-2.5 py-1 rounded-full truncate max-w-[165px]">
                      <Clock size={12} className="shrink-0" />
                      <span className="truncate">{party.urgency_badge || '실시간 모집중'}</span>
                    </span>
                    <span className="bg-slate-100 text-slate-700 text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 truncate max-w-[100px]">
                      {party.host_name}
                    </span>
                  </div>

                  {/* Store + Thumbnail */}
                  <button
                    type="button"
                    onClick={() => onSelectParty(party)}
                    className="flex items-center gap-3 text-left group"
                  >
                    <FoodImage
                      src={party.image_url}
                      alt={party.store_name}
                      className="w-16 h-16 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[15px] font-extrabold text-slate-900 group-hover:text-[#FF5733] transition-colors truncate">
                        {party.store_name}
                      </h3>
                      <p className="text-xs font-medium text-slate-600 truncate mt-0.5">
                        {party.menu_title}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1 truncate">
                        {party.pickup_zone} 수령 · {formatKrw(party.price_krw)}
                      </p>
                    </div>
                  </button>

                  {/* Price & Join CTA */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-slate-400 line-through tabular-nums">
                        배달비 {formatKrw(soloFee)}
                      </p>
                      <p className="text-base font-extrabold text-[#C2410C] tabular-nums leading-tight">
                        {formatKrw(party.delivery_fee_krw)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectParty(party)}
                      className="px-4 h-10 rounded-xl bg-[#FF5733] hover:bg-[#E84722] active:scale-[0.98] transition-all text-white text-xs font-bold shrink-0"
                    >
                      바로 합류
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: 학우 인기 맛집 피드 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[17px] sm:text-lg font-extrabold text-slate-900 tracking-tight">
            학우 인기 맛집 피드
          </h2>
          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
            {(
              [
                { id: 'latest', label: '최신순' },
                { id: 'fee', label: '배달비순' },
                { id: 'price', label: '가격순' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortMode(opt.id)}
                className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                  sortMode === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredParties.map((party) => {
            const isFav = favoriteIds.has(String(party.id));
            return (
              <div
                key={`feed-${String(party.id)}`}
                className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex items-center gap-3.5 hover:border-slate-300 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectParty(party)}
                  className="flex items-center gap-3.5 flex-1 min-w-0 text-left"
                >
                  <FoodImage
                    src={party.image_url}
                    alt={party.store_name}
                    className="w-[74px] h-[74px] rounded-2xl"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                        <Zap size={11} className="shrink-0" fill="currentColor" />
                        <span className="truncate max-w-[120px]">{party.urgency_badge}</span>
                      </span>
                      <span className="bg-slate-100 text-slate-600 text-[11px] font-bold px-2 py-0.5 rounded-full">
                        {party.category}
                      </span>
                    </div>

                    <h3 className="text-[15px] font-extrabold text-slate-900 truncate">
                      {party.store_name}
                    </h3>

                    <p className="text-xs text-slate-500 truncate tabular-nums">
                      {party.menu_title} · {formatKrw(party.price_krw)} · N빵 시 배달비{' '}
                      <strong className="text-[#FF5733]">{formatKrw(party.delivery_fee_krw)}</strong>
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(party.id)}
                  aria-label="찜하기"
                  className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-slate-50 transition-colors shrink-0"
                >
                  <Heart
                    size={18}
                    className={isFav ? 'text-[#FF5733]' : 'text-slate-300'}
                    fill={isFav ? '#FF5733' : 'none'}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
