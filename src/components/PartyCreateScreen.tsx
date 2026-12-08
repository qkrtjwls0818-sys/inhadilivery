import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  DeliveryParty,
  FOOD_IMAGE_PRESETS,
  NewDeliveryPartyInput,
  PARTY_CATEGORIES,
  PICKUP_ZONES,
  PartyCategory,
  PickupZone,
} from '../types/delivery';
import {
  createDeliveryParty,
  estimateSoloDeliveryFee,
  formatKrw,
  suggestFoodImage,
} from '../services/deliveryParties';
import { FoodImage } from './FoodImage';

interface PartyCreateScreenProps {
  parties: DeliveryParty[];
  defaultHostName: string;
  initialZone: PickupZone;
  prefillStore?: {
    store_name: string;
    menu_title: string;
    price_krw: number;
    delivery_fee_krw: number;
    category: PartyCategory;
    image_url: string;
  } | null;
  onPartyCreated: (party: DeliveryParty) => void;
  onSelectParty: (party: DeliveryParty) => void;
}

const STORE_PRESETS: Array<{
  store_name: string;
  menu_title: string;
  price_krw: number;
  delivery_fee_krw: number;
  category: PartyCategory;
  image_url: string;
}> = [
  {
    store_name: '후문 탕화쿵푸 마라탕',
    menu_title: '소고기 마라탕 1인 공구 (맵기 2단계)',
    price_krw: 11500,
    delivery_fee_krw: 1200,
    category: '배달비 N빵 공구',
    image_url: FOOD_IMAGE_PRESETS[0].url,
  },
  {
    store_name: '후문 백반·제육집',
    menu_title: '직화 제육덮밥 1인분 공구',
    price_krw: 8500,
    delivery_fee_krw: 1000,
    category: '공강 30분 컷',
    image_url: FOOD_IMAGE_PRESETS[1].url,
  },
  {
    store_name: '후문 원조 김치찌개',
    menu_title: '원조 돼지고기 김치찌개 1인반상',
    price_krw: 9500,
    delivery_fee_krw: 1200,
    category: '인하대 후문 맛집',
    image_url: FOOD_IMAGE_PRESETS[2].url,
  },
  {
    store_name: '후문 치킨마요·덮밥',
    menu_title: '왕치킨마요 컵밥 1인 특가',
    price_krw: 7900,
    delivery_fee_krw: 900,
    category: '1인분·소액 배달',
    image_url: FOOD_IMAGE_PRESETS[3].url,
  },
];

const URGENCY_PRESETS = [
  '10:00 남음 · 1/3명 참여',
  '공강 25분 컷 · 즉시주문',
  '마감 임박 · 2/3명 참여',
  '배달비 N빵 모집중',
];

export function PartyCreateScreen({
  parties,
  defaultHostName,
  initialZone,
  prefillStore,
  onPartyCreated,
  onSelectParty,
}: PartyCreateScreenProps) {
  const [storeName, setStoreName] = useState(prefillStore?.store_name ?? '후문 백반·제육집');
  const [menuTitle, setMenuTitle] = useState(prefillStore?.menu_title ?? '직화 제육덮밥 1인분');
  const [priceKrw, setPriceKrw] = useState<number>(prefillStore?.price_krw ?? 8500);
  const [deliveryFeeKrw, setDeliveryFeeKrw] = useState<number>(
    prefillStore?.delivery_fee_krw ?? 1000,
  );
  const [category, setCategory] = useState<PartyCategory>(
    prefillStore?.category ?? '배달비 N빵 공구',
  );
  const [pickupZone, setPickupZone] = useState<PickupZone>(initialZone);
  const [hostName, setHostName] = useState(defaultHostName || '컴정보 24학번 김민수');
  const [urgencyBadge, setUrgencyBadge] = useState('10:00 남음 · 1/3명 참여');
  const [imageUrl, setImageUrl] = useState(
    prefillStore?.image_url ?? FOOD_IMAGE_PRESETS[1].url,
  );

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<{
    message: string;
    code?: string;
  } | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const soloEstimate = estimateSoloDeliveryFee(deliveryFeeKrw);
  const savedAmount = Math.max(0, soloEstimate - deliveryFeeKrw);

  const applyPreset = (preset: (typeof STORE_PRESETS)[number]) => {
    setStoreName(preset.store_name);
    setMenuTitle(preset.menu_title);
    setPriceKrw(preset.price_krw);
    setDeliveryFeeKrw(preset.delivery_fee_krw);
    setCategory(preset.category);
    setImageUrl(preset.image_url);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    if (!storeName.trim() || !menuTitle.trim()) {
      setSubmitError({ message: '매장명과 메뉴명을 모두 입력해 주세요.' });
      return;
    }

    setSubmitting(true);
    const input: NewDeliveryPartyInput = {
      store_name: storeName.trim(),
      menu_title: menuTitle.trim(),
      price_krw: Number(priceKrw) || 0,
      delivery_fee_krw: Number(deliveryFeeKrw) || 0,
      category,
      host_name: hostName.trim() || '인하공전 학우',
      pickup_zone: pickupZone,
      urgency_badge: urgencyBadge.trim() || '실시간 모집중',
      image_url: imageUrl.trim() || suggestFoodImage(storeName, menuTitle),
    };

    const { data, error, errorCode } = await createDeliveryParty(input);
    setSubmitting(false);

    if (error || !data) {
      setSubmitError({
        message: error ?? '공구방 저장 중 알 수 없는 오류가 발생했습니다.',
        code: errorCode,
      });
      return;
    }

    setSubmitSuccess(`${data.store_name} N빵 공구 방이 실시간으로 등록되었습니다!`);
    onPartyCreated(data);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            배달비 N빵 파티 만들기 · 공구방
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            공구방을 열면 인하공전 학우들의 홈 피드에 실시간으로 즉시 공유됩니다.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-full self-start sm:self-auto">
          <Sparkles size={13} />
          현재 모집중인 방 {parties.length}개
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Create Party Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 shadow-[0_4px_20px_rgba(15,23,42,0.04)] p-5 space-y-4"
        >
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-500">후문 인기 매장 빠른 선택</p>
            <div className="flex flex-wrap gap-1.5">
              {STORE_PRESETS.map((preset) => (
                <button
                  key={preset.store_name}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    storeName === preset.store_name
                      ? 'bg-[#1C2536] text-white border-[#1C2536]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {preset.store_name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                매장명
              </label>
              <input
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="예: 후문 탕화쿵푸 마라탕"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 outline-none focus:border-[#FF5733] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                메뉴명 / 공구 제목
              </label>
              <input
                type="text"
                required
                value={menuTitle}
                onChange={(e) => setMenuTitle(e.target.value)}
                placeholder="예: 소고기 마라탕 1인 공구"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 outline-none focus:border-[#FF5733] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                메뉴 가격 (원)
              </label>
              <input
                type="number"
                min={0}
                step={100}
                required
                value={priceKrw}
                onChange={(e) => setPriceKrw(Number(e.target.value))}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none focus:border-[#FF5733] focus:bg-white tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                N빵 배달비 (원)
              </label>
              <input
                type="number"
                min={0}
                step={100}
                required
                value={deliveryFeeKrw}
                onChange={(e) => setDeliveryFeeKrw(Number(e.target.value))}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-[#FF5733] outline-none focus:border-[#FF5733] focus:bg-white tabular-nums"
              />
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                방장 표시명
              </label>
              <input
                type="text"
                required
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="예: 컴정보 24 김민수"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 outline-none focus:border-[#FF5733] focus:bg-white"
              />
            </div>
          </div>

          {/* Pickup Zone Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              교내 수령 구역
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PICKUP_ZONES.map((zone) => (
                <button
                  key={zone}
                  type="button"
                  onClick={() => setPickupZone(zone)}
                  className={`py-2.5 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                    pickupZone === zone
                      ? 'bg-[#1C2536] text-white border-[#1C2536]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {zone}
                </button>
              ))}
            </div>
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              카테고리
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PARTY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-left ${
                    category === cat
                      ? 'bg-orange-50 text-[#C2410C] border-[#FF5733]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Urgency Badge + Image Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                모집 상태 배지
              </label>
              <input
                type="text"
                value={urgencyBadge}
                onChange={(e) => setUrgencyBadge(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 outline-none focus:border-[#FF5733] focus:bg-white"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {URGENCY_PRESETS.map((badge) => (
                  <button
                    key={badge}
                    type="button"
                    onClick={() => setUrgencyBadge(badge)}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600"
                  >
                    {badge}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                대표 음식 사진 선택
              </label>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {FOOD_IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className={`shrink-0 rounded-xl p-0.5 border-2 transition-all ${
                      imageUrl === preset.url
                        ? 'border-[#FF5733] scale-[1.03]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                    title={preset.label}
                  >
                    <FoodImage
                      src={preset.url}
                      alt={preset.label}
                      className="w-12 h-12 rounded-lg"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live N빵 Savings Summary */}
          <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200/80 p-3.5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-emerald-800">
                N빵 배달비 절약 시뮬레이션
              </p>
              <p className="text-[11px] text-emerald-700 mt-0.5 tabular-nums">
                1인 주문 예상 배달비 {formatKrw(soloEstimate)} → N빵 시 {formatKrw(deliveryFeeKrw)}
              </p>
            </div>
            <span className="text-sm font-extrabold text-emerald-700 shrink-0 tabular-nums">
              -{formatKrw(savedAmount)} 절약
            </span>
          </div>

          {submitError && (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-red-700 text-xs font-bold">
                <AlertCircle size={15} className="shrink-0" />
                <span>
                  공구방 등록 실패{submitError.code ? ` (코드 ${submitError.code})` : ''}
                </span>
              </div>
              <p className="text-xs text-red-600">{submitError.message}</p>
              {submitError.code === '42501' && (
                <p className="text-[11px] text-red-700 bg-white/80 rounded-xl p-2 font-mono break-all">
                  Supabase SQL Editor에서 INSERT 정책을 허용해 주세요: CREATE POLICY &quot;Allow public insert&quot; ON delivery_parties FOR INSERT WITH CHECK (true);
                </p>
              )}
            </div>
          )}

          {submitSuccess && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center gap-2 text-emerald-800 text-xs font-bold">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{submitSuccess}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-13 rounded-2xl bg-[#FF5733] hover:bg-[#E84722] disabled:bg-slate-300 text-white font-extrabold text-sm shadow-[0_6px_18px_rgba(255,87,51,0.28)] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            <Plus size={17} strokeWidth={2.5} />
            <span>
              {submitting
                ? '공구방 등록 중...'
                : `N빵 파티 등록하기 · 총 ${formatKrw(priceKrw + deliveryFeeKrw)}`}
            </span>
          </button>
        </form>

        {/* Right: Active Rooms Live List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
              <Users size={17} className="text-[#FF5733]" />
              <span>실시간 N빵 공구방 목록</span>
            </h2>
            <span className="text-xs font-bold text-slate-400 tabular-nums">
              {parties.length}개 진행중
            </span>
          </div>

          <div className="space-y-2.5">
            {parties.map((party) => (
              <button
                key={`room-${String(party.id)}`}
                type="button"
                onClick={() => onSelectParty(party)}
                className="w-full text-left bg-white rounded-2xl border border-slate-200/80 hover:border-[#FF5733] p-3.5 flex items-center gap-3 transition-colors shadow-[0_2px_8px_rgba(15,23,42,0.02)]"
              >
                <FoodImage
                  src={party.image_url}
                  alt={party.store_name}
                  className="w-16 h-16 rounded-xl"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-800 px-2 py-0.5 rounded-full truncate">
                      <Clock size={10} />
                      {party.urgency_badge}
                    </span>
                    <span className="text-[11px] font-extrabold text-[#FF5733] shrink-0 tabular-nums">
                      배달비 {formatKrw(party.delivery_fee_krw)}
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-slate-900 truncate">
                    {party.store_name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                    <MapPin size={11} className="shrink-0 text-slate-400" />
                    <span>
                      {party.pickup_zone} · {party.host_name}
                    </span>
                  </p>
                </div>
              </button>
            ))}

            {parties.length === 0 && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 text-center text-xs text-slate-500">
                왼쪽 폼에서 첫 번째 N빵 공구방을 등록하면 이곳과 홈 피드에 실시간으로 표시됩니다.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
