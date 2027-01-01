export type AppView = 'storefronts' | 'desk' | 'proof' | 'todo' | 'directory';

export type ShopKind = 'food' | 'grocery' | 'salon';

export type ShopEventType = 'menu' | 'trinicart' | 'whatsapp' | 'maps';

export interface ShopEventCounts {
  menu: number;
  trinicart: number;
  whatsapp: number;
  maps: number;
}

export type PilotStatus = 'free_pilot' | 'proof_ready' | 'signed_contract' | 'paused';

export interface PilotConfig {
  status: PilotStatus;
  startDate: string; // YYYY-MM-DD
  trialDays: number;
  revenueGoalTTD: number;
  monthlyFeeTTD: number;
  domainOwner: 'you' | 'client';
}

export interface ShopItem {
  id: string;
  name: string;
  category: string;
  description: string;
  priceTTD: number;
  meta: string; // e.g. "Ready in 15 min" or "1 kg" or "60 min"
  barcode?: string;
  popular?: boolean;
}

export interface ShopTheme {
  bannerBg: string;
  bannerAccent: string;
  bannerInk: string;
  bannerSub: string;
  accentHex: string;
  monogram: string;
  pageBg: string;
  surfaceBg: string;
  borderColor: string;
  inkColor: string;
  mutedColor: string;
  ctaTextColor: string;
  navStyle: 'warm' | 'bold' | 'editorial' | 'refined' | 'modern';
}

export interface ShopHighlight {
  label: string;
  title: string;
  detail: string;
}

export interface ShopFaq {
  question: string;
  answer: string;
}

export interface DemoShop {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  kind: ShopKind;
  categoryLabel: string;
  address: string;
  phone: string;
  whatsappDigits: string;
  rating: number | null;
  reviews: number | null;
  hours: string;
  hoursDetail: { days: string; time: string }[];
  tagline: string;
  heroCtaLabel: string;
  storyEyebrow: string;
  storyTitle: string;
  storyParagraphs: string[];
  highlights: ShopHighlight[];
  specialNoteTitle: string;
  specialNoteBody: string;
  faqs: ShopFaq[];
  pitchHook: string;
  templateReason: string;
  priceRangeLabel: string;
  theme: ShopTheme;
  items: ShopItem[];
  sampleBookingSlots?: string[];
  pickupNote: string;
  deliveryAvailable: boolean;
  deliveryFeeTTD: number;
  freeDeliveryOverTTD: number;
  mapQuery: string;
}

export interface CartItem {
  itemId: string;
  shopId: string;
  name: string;
  priceTTD: number;
  quantity: number;
  meta: string;
}

export type OrderStatus = 'needs_approval' | 'approved' | 'invoice_due' | 'fulfilled';

export type FulfillmentType = 'pickup' | 'delivery' | 'appointment';

export type PaymentMethod = 'cash' | 'bank_transfer' | 'linx_pickup' | 'wipay_link';

export interface OrderRecord {
  id: string;
  invoiceNumber: string;
  shopId: string;
  shopName: string;
  shopPhone: string;
  shopWhatsappDigits: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: FulfillmentType;
  deliveryAddress?: string;
  preferredSlot?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: {
    name: string;
    quantity: number;
    priceTTD: number;
  }[];
  subtotalTTD: number;
  deliveryFeeTTD: number;
  totalTTD: number;
  status: OrderStatus;
  paid: boolean;
  createdAt: string;
  source: 'demo_checkout' | 'seed';
}

export type WaveGroup = 'wave1' | 'wave2' | 'wave3' | 'has_website';

export type LeadStage =
  | 'not_contacted'
  | 'demo_sent'
  | 'meeting_booked'
  | 'paying_client'
  | 'on_hold';

export interface DirectoryBusiness {
  id: string;
  name: string;
  category: string;
  sector: string;
  address: string | null;
  phone: string | null;
  whatsapp?: string | null;
  rating?: number | null;
  reviews?: number | null;
  website?: string | null;
  socialSummary?: string | null;
  opportunity: string;
  wave: WaveGroup;
  demoShopId?: string;
  holdReason?: string;
}

export interface TodoTask {
  id: string;
  phase: 1 | 2 | 3 | 4;
  title: string;
  detail: string;
  done: boolean;
  linkedShopId?: string;
  custom?: boolean;
}

export interface TodoPhaseInfo {
  phase: 1 | 2 | 3 | 4;
  title: string;
  goal: string;
  timeframe: string;
}
