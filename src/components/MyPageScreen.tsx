import {
  CheckCircle2,
  LogOut,
  MapPin,
  Ticket,
  Users,
  Wallet,
} from 'lucide-react';
import {
  DeliveryParty,
  PICKUP_ZONES,
  PickupZone,
  StudentProfile,
} from '../types/delivery';
import { estimateSoloDeliveryFee, formatKrw } from '../services/deliveryParties';
import { FoodImage } from './FoodImage';

interface MyPageScreenProps {
  profile: StudentProfile;
  parties: DeliveryParty[];
  onChangeDefaultZone: (zone: PickupZone) => void;
  onSelectParty: (party: DeliveryParty) => void;
  onResetAuth: () => void;
}

export function MyPageScreen({
  profile,
  parties,
  onChangeDefaultZone,
  onSelectParty,
  onResetAuth,
}: MyPageScreenProps) {
  const totalSavedEstimate = parties.reduce((acc, p) => {
    const solo = estimateSoloDeliveryFee(p.delivery_fee_krw);
    return acc + Math.max(0, solo - p.delivery_fee_krw);
  }, 0);

  return (
    <div className="space-y-5 pb-8">
      {/* Verified Student Card */}
      <div className="bg-[#1C2536] text-white rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 text-xs font-bold px-2.5 py-1 rounded-full">
            <CheckCircle2 size={13} />
            <span>인하공전 재학생 인증 완료</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            {profile.displayName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 tabular-nums">
            {profile.email} · {profile.department}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAuth}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors self-start sm:self-auto"
        >
          <LogOut size={14} />
          <span>재학 인증 화면 보기</span>
        </button>
      </div>

      {/* Metrics & Welcome Coupon */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5733]">
              <Ticket size={14} />
              웰컴 혜택
            </span>
            <h2 className="text-base font-extrabold text-slate-900">
              웰컴 배달비 3,000원 쿠폰
            </h2>
            <p className="text-xs text-slate-500">
              {profile.welcomeCouponAvailable
                ? '다음 N빵 공구 주문 시 자동 적용 가능'
                : '웰컴 쿠폰 사용 완료'}
            </p>
          </div>
          <span
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold shrink-0 ${
              profile.welcomeCouponAvailable
                ? 'bg-orange-50 text-[#C2410C]'
                : 'bg-slate-100 text-slate-400'
            }`}
          >
            {profile.welcomeCouponAvailable ? '사용 가능' : '사용 완료'}
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
              <Wallet size={14} />
              누적 N빵 절약
            </span>
            <h2 className="text-base font-extrabold text-slate-900 tabular-nums">
              현재 피드 기준 {formatKrw(totalSavedEstimate)} 절약 가능
            </h2>
            <p className="text-xs text-slate-500 tabular-nums">
              실시간 공구 방 {parties.length}건 연동 중
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Users size={20} />
          </div>
        </div>
      </div>

      {/* Default Pickup Zone Setting */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <MapPin size={15} className="text-[#FF5733]" />
            <span>기본 교내 수령 구역</span>
          </h2>
          <span className="text-xs text-slate-400">홈 피드 기본 필터</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {PICKUP_ZONES.map((zone) => {
            const active = profile.defaultPickupZone === zone;
            return (
              <button
                key={zone}
                type="button"
                onClick={() => onChangeDefaultZone(zone)}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                  active
                    ? 'bg-[#1C2536] text-white border-[#1C2536]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {zone}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Participated / Hosted Parties */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900">
          최근 등록된 인하공전 N빵 공구 내역
        </h2>
        {parties.length === 0 ? (
          <p className="text-xs text-slate-500 py-3">
            아직 등록된 공구 방 내역이 없습니다.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {parties.slice(0, 5).map((party) => (
              <button
                key={`my-${String(party.id)}`}
                type="button"
                onClick={() => onSelectParty(party)}
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 rounded-xl px-2 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FoodImage
                    src={party.image_url}
                    alt={party.store_name}
                    className="w-12 h-12 rounded-xl"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {party.store_name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {party.menu_title} · {party.pickup_zone}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-[#FF5733] shrink-0 tabular-nums">
                  배달비 {formatKrw(party.delivery_fee_krw)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
