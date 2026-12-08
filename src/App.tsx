import { useCallback, useEffect, useState } from 'react';
import {
  Bike,
  Heart,
  Home,
  Plus,
  ReceiptText,
  User,
  Users,
} from 'lucide-react';
import {
  AppTab,
  DeliveryParty,
  PartyCategory,
  PickupZone,
  StudentProfile,
} from './types/delivery';
import {
  fetchDeliveryParties,
  subscribeToDeliveryParties,
} from './services/deliveryParties';
import { OnboardingScreen } from './components/OnboardingScreen';
import { HomeScreen } from './components/HomeScreen';
import { StoreDetailScreen } from './components/StoreDetailScreen';
import { PartyCreateScreen } from './components/PartyCreateScreen';
import { OrderStatusScreen } from './components/OrderStatusScreen';
import { FavoritesScreen } from './components/FavoritesScreen';
import { MyPageScreen } from './components/MyPageScreen';

const PROFILE_STORAGE_KEY = 'inha_delivery_student_profile_v1';
const FAVORITES_STORAGE_KEY = 'inha_delivery_favorites_v1';

export default function App() {
  const [profile, setProfile] = useState<StudentProfile | null>(() => {
    try {
      const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as StudentProfile) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [detailParty, setDetailParty] = useState<DeliveryParty | null>(null);
  const [activeOrderParty, setActiveOrderParty] = useState<DeliveryParty | null>(null);
  const [prefillStore, setPrefillStore] = useState<{
    store_name: string;
    menu_title: string;
    price_krw: number;
    delivery_fee_krw: number;
    category: PartyCategory;
    image_url: string;
  } | null>(null);

  const [parties, setParties] = useState<DeliveryParty[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [recentRealtimeNotice, setRecentRealtimeNotice] = useState<string | null>(null);

  const [selectedZone, setSelectedZone] = useState<PickupZone | '전체'>(
    profile?.defaultPickupZone ?? '전체',
  );
  const [selectedCategory, setSelectedCategory] = useState<PartyCategory | '전체'>('전체');

  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => {
    try {
      const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as string[]) : [];
      return new Set(parsed);
    } catch {
      return new Set();
    }
  });

  const loadParties = useCallback(async () => {
    setLoading(true);
    const { data, error } = await fetchDeliveryParties();
    setParties(data);
    setFetchError(error);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadParties();

    const unsubscribe = subscribeToDeliveryParties({
      onInsert: (newParty) => {
        setParties((prev) => {
          const exists = prev.some((item) => String(item.id) === String(newParty.id));
          if (exists) return prev;
          return [newParty, ...prev];
        });

        setRecentRealtimeNotice(
          `새 공구방 등록: ${newParty.store_name} (${newParty.pickup_zone})`,
        );
      },
      onUpdate: (updated) => {
        setParties((prev) =>
          prev.map((item) =>
            String(item.id) === String(updated.id) ? updated : item,
          ),
        );
      },
      onDelete: (deletedId) => {
        setParties((prev) =>
          prev.filter((item) => String(item.id) !== String(deletedId)),
        );
      },
    });

    return () => {
      unsubscribe();
    };
  }, [loadParties]);

  const handleVerified = (verifiedProfile: StudentProfile) => {
    setProfile(verifiedProfile);
    setSelectedZone('전체');
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(verifiedProfile));
    } catch {
      // ignore storage errors
    }
  };

  const handleResetAuth = () => {
    setProfile(null);
    setDetailParty(null);
    try {
      window.localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleChangeDefaultZone = (zone: PickupZone) => {
    if (!profile) return;
    const updated: StudentProfile = { ...profile, defaultPickupZone: zone };
    setProfile(updated);
    setSelectedZone(zone);
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
  };

  const handleToggleFavorite = (id: string | number) => {
    const key = String(id);
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      try {
        window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handlePartyCreated = (created: DeliveryParty) => {
    // Immediately synchronize local state (deduplicated with Realtime INSERT)
    setParties((prev) => {
      const exists = prev.some((item) => String(item.id) === String(created.id));
      if (exists) return prev;
      return [created, ...prev];
    });
    setActiveOrderParty(created);
    setPrefillStore(null);

    // Ensure the user's current filters won't hide their newly created party when jumping to Home
    if (selectedZone !== '전체' && selectedZone !== created.pickup_zone) {
      setSelectedZone(created.pickup_zone as PickupZone);
    }
    if (selectedCategory !== '전체' && selectedCategory !== created.category) {
      setSelectedCategory('전체');
    }

    setDetailParty(null);
    setActiveTab('home');
  };

  const handleJoinOrderFromDetail = (
    party: DeliveryParty,
    chosenZone: PickupZone,
    _quantity: number,
  ) => {
    const updatedParty: DeliveryParty = { ...party, pickup_zone: chosenZone };
    setActiveOrderParty(updatedParty);
    setDetailParty(null);
    setActiveTab('order');
  };

  const handleCreatePartyForStore = (party: DeliveryParty, chosenZone: PickupZone) => {
    const allowedCat: PartyCategory =
      party.category === '인하대 후문 맛집' ||
      party.category === '1인분·소액 배달' ||
      party.category === '공강 30분 컷' ||
      party.category === '배달비 N빵 공구'
        ? party.category
        : '배달비 N빵 공구';

    setPrefillStore({
      store_name: party.store_name,
      menu_title: party.menu_title,
      price_krw: party.price_krw,
      delivery_fee_krw: party.delivery_fee_krw,
      category: allowedCat,
      image_url: party.image_url,
    });
    setSelectedZone(chosenZone);
    setDetailParty(null);
    setActiveTab('parties');
  };

  if (!profile) {
    return <OnboardingScreen onVerified={handleVerified} />;
  }

  const navItems: Array<{ id: AppTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: '홈', icon: Home },
    { id: 'parties', label: '공구방', icon: Users },
    { id: 'order', label: '주문현황', icon: ReceiptText },
    { id: 'favorites', label: '찜', icon: Heart },
    { id: 'mypage', label: '마이', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-slate-900 flex flex-col">
      {/* Desktop Top Navigation Bar (3-zone contract) */}
      <header className="hidden md:block sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              setDetailParty(null);
              setActiveTab('home');
            }}
            className="inline-flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-xl bg-[#FF5733] text-white flex items-center justify-center">
              <Bike size={17} strokeWidth={2.4} />
            </span>
            <span>인하배달</span>
          </button>

          <nav className="flex items-center gap-6">
            {navItems.map((item) => {
              const active = !detailParty && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setDetailParty(null);
                    setActiveTab(item.id);
                  }}
                  className={`text-sm font-bold whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-[#FF5733] border-[#FF5733]'
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              setDetailParty(null);
              setPrefillStore(null);
              setActiveTab('parties');
            }}
            className="px-4 py-2 rounded-xl bg-[#FF5733] hover:bg-[#E84722] text-white text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span>파티 만들기</span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 md:pb-10">
        {detailParty ? (
          <StoreDetailScreen
            party={detailParty}
            allParties={parties}
            isFavorite={favoriteIds.has(String(detailParty.id))}
            onToggleFavorite={() => handleToggleFavorite(detailParty.id)}
            onBack={() => setDetailParty(null)}
            onJoinOrder={handleJoinOrderFromDetail}
            onCreatePartyForStore={handleCreatePartyForStore}
          />
        ) : activeTab === 'home' ? (
          <HomeScreen
            parties={parties}
            loading={loading}
            fetchError={fetchError}
            selectedZone={selectedZone}
            onSelectZone={setSelectedZone}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onSelectParty={(party) => setDetailParty(party)}
            onOpenCreateParty={() => {
              setPrefillStore(null);
              setActiveTab('parties');
            }}
            onRefresh={loadParties}
            recentRealtimeNotice={recentRealtimeNotice}
            onClearRealtimeNotice={() => setRecentRealtimeNotice(null)}
          />
        ) : activeTab === 'parties' ? (
          <PartyCreateScreen
            parties={parties}
            defaultHostName={profile.displayName}
            initialZone={
              selectedZone === '전체' ? profile.defaultPickupZone : selectedZone
            }
            prefillStore={prefillStore}
            onPartyCreated={handlePartyCreated}
            onSelectParty={(party) => setDetailParty(party)}
          />
        ) : activeTab === 'order' ? (
          <OrderStatusScreen
            activeParty={activeOrderParty}
            allParties={parties}
            onSelectPartyForStatus={(party) => setActiveOrderParty(party)}
            onGoHome={() => setActiveTab('home')}
          />
        ) : activeTab === 'favorites' ? (
          <FavoritesScreen
            parties={parties}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onSelectParty={(party) => setDetailParty(party)}
            onGoHome={() => setActiveTab('home')}
          />
        ) : (
          <MyPageScreen
            profile={profile}
            parties={parties}
            onChangeDefaultZone={handleChangeDefaultZone}
            onSelectParty={(party) => setDetailParty(party)}
            onResetAuth={handleResetAuth}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="하단 내비게이션"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {navItems.map((item) => {
            const IconComp = item.icon;
            const active = !detailParty && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setDetailParty(null);
                  setActiveTab(item.id);
                }}
                className={`flex flex-col items-center justify-center h-full gap-1 transition-colors ${
                  active ? 'text-[#FF5733]' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <IconComp size={20} strokeWidth={active ? 2.4 : 1.9} />
                <span className="text-[10px] font-bold tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
