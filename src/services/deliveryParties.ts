import { supabase } from '../lib/supabase';
import {
  DeliveryParty,
  FOOD_IMAGE_PRESETS,
  NewDeliveryPartyInput,
} from '../types/delivery';

const DELIVERY_PARTY_COLUMNS =
  'id, store_name, menu_title, price_krw, delivery_fee_krw, category, host_name, pickup_zone, urgency_badge, image_url, created_at';

export async function fetchDeliveryParties(): Promise<{
  data: DeliveryParty[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('delivery_parties')
    .select(DELIVERY_PARTY_COLUMNS)
    .order('created_at', { ascending: false });

  if (error) {
    return { data: [], error: `${error.message}${error.code ? ` (${error.code})` : ''}` };
  }

  return { data: (data ?? []) as DeliveryParty[], error: null };
}

export async function createDeliveryParty(input: NewDeliveryPartyInput): Promise<{
  data: DeliveryParty | null;
  error: string | null;
  errorCode?: string;
}> {
  const payload = {
    store_name: input.store_name.trim(),
    menu_title: input.menu_title.trim(),
    price_krw: Math.max(0, Math.round(Number(input.price_krw) || 0)),
    delivery_fee_krw: Math.max(0, Math.round(Number(input.delivery_fee_krw) || 0)),
    category: input.category,
    host_name: input.host_name.trim() || '인하공전 학우',
    pickup_zone: input.pickup_zone,
    urgency_badge: input.urgency_badge.trim() || '실시간 모집중',
    image_url: input.image_url.trim() || suggestFoodImage(input.store_name, input.menu_title),
  };

  const { data, error } = await supabase
    .from('delivery_parties')
    .insert([payload])
    .select(DELIVERY_PARTY_COLUMNS)
    .single();

  if (error) {
    return {
      data: null,
      error: error.message,
      errorCode: error.code,
    };
  }

  return { data: data as DeliveryParty, error: null };
}

export function subscribeToDeliveryParties(callbacks: {
  onInsert: (party: DeliveryParty) => void;
  onUpdate?: (party: DeliveryParty) => void;
  onDelete?: (id: string | number) => void;
}) {
  const channel = supabase
    .channel('delivery_parties_realtime')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'delivery_parties',
      },
      (payload) => {
        if (payload.new) {
          callbacks.onInsert(payload.new as DeliveryParty);
        }
      },
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'delivery_parties',
      },
      (payload) => {
        if (payload.new && callbacks.onUpdate) {
          callbacks.onUpdate(payload.new as DeliveryParty);
        }
      },
    )
    .on(
      'postgres_changes',
      {
        event: 'DELETE',
        schema: 'public',
        table: 'delivery_parties',
      },
      (payload) => {
        if (payload.old && 'id' in payload.old && callbacks.onDelete) {
          callbacks.onDelete(payload.old.id as string | number);
        }
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export function formatKrw(value: number): string {
  return `${Math.round(value).toLocaleString('ko-KR')}원`;
}

export function estimateSoloDeliveryFee(splitFeeKrw: number): number {
  if (splitFeeKrw <= 0) return 3000;
  return Math.max(splitFeeKrw * 3, splitFeeKrw + 2000);
}

export function suggestFoodImage(storeName: string, menuTitle: string): string {
  const text = `${storeName} ${menuTitle}`.toLowerCase();
  if (text.includes('마라') || text.includes('탕화') || text.includes('짬뽕')) {
    return FOOD_IMAGE_PRESETS[0].url;
  }
  if (text.includes('제육') || text.includes('백반') || text.includes('삼겹')) {
    return FOOD_IMAGE_PRESETS[1].url;
  }
  if (text.includes('김치') || text.includes('찌개') || text.includes('국밥')) {
    return FOOD_IMAGE_PRESETS[2].url;
  }
  if (text.includes('치킨') || text.includes('마요') || text.includes('덮밥') || text.includes('돈까스')) {
    return FOOD_IMAGE_PRESETS[3].url;
  }
  if (text.includes('떡볶이') || text.includes('로제') || text.includes('분식')) {
    return FOOD_IMAGE_PRESETS[4].url;
  }
  return FOOD_IMAGE_PRESETS[1].url;
}
