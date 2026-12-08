import { Heart } from 'lucide-react';
import { DeliveryParty } from '../types/delivery';
import { formatKrw } from '../services/deliveryParties';
import { FoodImage } from './FoodImage';

interface FavoritesScreenProps {
  parties: DeliveryParty[];
  favoriteIds: Set<string>;
  onToggleFavorite: (id: string | number) => void;
  onSelectParty: (party: DeliveryParty) => void;
  onGoHome: () => void;
}

export function FavoritesScreen({
  parties,
  favoriteIds,
  onToggleFavorite,
  onSelectParty,
  onGoHome,
}: FavoritesScreenProps) {
  const favorites = parties.filter((p) => favoriteIds.has(String(p.id)));

  return (
    <div className="space-y-4 pb-8">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
          찜한 공구방 · 맛집
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          하트를 눌러 저장한 인하대 후문 맛집과 공구 방을 모아봅니다.
        </p>
      </div>

      {favorites.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#FF5733] flex items-center justify-center mx-auto">
            <Heart size={22} />
          </div>
          <p className="text-sm font-bold text-slate-800">아직 찜한 매장이 없습니다</p>
          <p className="text-xs text-slate-500">
            홈 피드에서 마음에 드는 매장 하트를 눌러 저장해 보세요.
          </p>
          <button
            type="button"
            onClick={onGoHome}
            className="px-5 py-2.5 rounded-xl bg-[#FF5733] text-white text-xs font-bold"
          >
            홈 피드 둘러보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {favorites.map((party) => (
            <div
              key={`fav-${String(party.id)}`}
              className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => onSelectParty(party)}
                className="flex items-center gap-3.5 flex-1 min-w-0 text-left"
              >
                <FoodImage
                  src={party.image_url}
                  alt={party.store_name}
                  className="w-16 h-16 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-slate-900 truncate">
                    {party.store_name}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {party.menu_title}
                  </p>
                  <p className="text-xs font-bold text-[#FF5733] mt-1 tabular-nums">
                    {party.pickup_zone} · 배달비 {formatKrw(party.delivery_fee_krw)}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(party.id)}
                aria-label="찜 해제"
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-slate-50 shrink-0"
              >
                <Heart size={18} className="text-[#FF5733]" fill="#FF5733" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
