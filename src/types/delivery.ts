export type PartyCategory =
  | '인하대 후문 맛집'
  | '1인분·소액 배달'
  | '공강 30분 컷'
  | '배달비 N빵 공구';

export type PickupZone =
  | '7호관·종합관 앞'
  | '도서관 앞'
  | '정문'
  | '후문';

export interface DeliveryParty {
  id: string | number;
  store_name: string;
  menu_title: string;
  price_krw: number;
  delivery_fee_krw: number;
  category: PartyCategory | string;
  host_name: string;
  pickup_zone: PickupZone | string;
  urgency_badge: string;
  image_url: string;
  created_at: string;
}

export interface NewDeliveryPartyInput {
  store_name: string;
  menu_title: string;
  price_krw: number;
  delivery_fee_krw: number;
  category: PartyCategory;
  host_name: string;
  pickup_zone: PickupZone;
  urgency_badge: string;
  image_url: string;
}

export type AppTab = 'home' | 'parties' | 'order' | 'favorites' | 'mypage';

export type AppScreen =
  | 'onboarding'
  | 'home'
  | 'store_detail'
  | 'create_party'
  | 'order_status'
  | 'favorites'
  | 'mypage';

export interface StudentProfile {
  studentId: string;
  email: string;
  displayName: string;
  department: string;
  verifiedAt: string;
  welcomeCouponAvailable: boolean;
  defaultPickupZone: PickupZone;
}

export const PICKUP_ZONES: PickupZone[] = [
  '7호관·종합관 앞',
  '도서관 앞',
  '정문',
  '후문',
];

export const PARTY_CATEGORIES: PartyCategory[] = [
  '인하대 후문 맛집',
  '1인분·소액 배달',
  '공강 30분 컷',
  '배달비 N빵 공구',
];

export const FOOD_IMAGE_PRESETS = [
  {
    label: '마라탕·중식',
    url: '/src/assets/images/food_malatang_1796715300589.jpg',
  },
  {
    label: '직화 제육·백반',
    url: '/src/assets/images/food_jeyuk_1796715300452.jpg',
  },
  {
    label: '김치찌개·한식',
    url: '/src/assets/images/food_kimchi_jjigae_1796715301834.jpg',
  },
  {
    label: '치킨마요·덮밥',
    url: '/src/assets/images/food_chicken_cupbap_1796715301715.jpg',
  },
  {
    label: '로제떡볶이·분식',
    url: '/src/assets/images/food_tteokbokki_1796715302403.jpg',
  },
];
