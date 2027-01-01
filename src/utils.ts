import type { DemoShop, DirectoryBusiness, OrderRecord, PaymentMethod } from './types';

export function formatTTD(amount: number): string {
  return `TT$${amount.toFixed(0)}`;
}

export function formatTTDExact(amount: number): string {
  return `TT$${amount.toFixed(2)}`;
}

export function buildTriniCartUrl(
  baseUrl: string,
  shopSlug: string,
  itemId?: string
): string {
  const cleanBase = baseUrl.trim().replace(/\/+$/, '');
  if (!cleanBase) return '';
  const params = new URLSearchParams({ store: shopSlug });
  if (itemId) params.set('item', itemId);
  return `${cleanBase}/?${params.toString()}`;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportShopCatalogCsv(shop: DemoShop): void {
  const header = ['barcode', 'name', 'category', 'price_ttd', 'description', 'unit_or_prep', 'in_stock'];
  const rows = shop.items.map((item) => [
    escapeCsvCell(item.barcode ?? ''),
    escapeCsvCell(item.name),
    escapeCsvCell(item.category),
    item.priceTTD.toFixed(2),
    escapeCsvCell(item.description),
    escapeCsvCell(item.meta),
    'true',
  ]);

  const csvContent = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${shop.slug}-trinicart-catalog.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportProofOrdersCsv(
  shop: DemoShop,
  orders: OrderRecord[]
): void {
  const header = [
    'order_id',
    'invoice_number',
    'date',
    'customer_name',
    'fulfillment',
    'items',
    'total_ttd',
    'status',
    'paid',
  ];
  const rows = orders.map((order) => [
    escapeCsvCell(order.id),
    escapeCsvCell(order.invoiceNumber),
    escapeCsvCell(new Date(order.createdAt).toISOString().slice(0, 10)),
    escapeCsvCell(order.customerName),
    escapeCsvCell(order.fulfillmentType),
    escapeCsvCell(order.items.map((i) => `${i.quantity}x ${i.name}`).join('; ')),
    order.totalTTD.toFixed(2),
    escapeCsvCell(order.status),
    order.paid ? 'yes' : 'no',
  ]);

  const csvContent = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${shop.slug}-pilot-income-report.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function toWhatsappDigits(raw: string | null | undefined): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 7) return `1868${digits}`;
  if (digits.length === 10 && digits.startsWith('868')) return `1${digits}`;
  return digits;
}

export function buildWhatsappUrl(phoneDigits: string, message: string): string {
  const encoded = encodeURIComponent(message);
  if (!phoneDigits) return `https://wa.me/?text=${encoded}`;
  return `https://wa.me/${phoneDigits}?text=${encoded}`;
}

export function paymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'cash':
      return 'Cash on Pickup / Delivery';
    case 'bank_transfer':
      return 'Bank Transfer (Republic / FCB / Scotia)';
    case 'linx_pickup':
      return 'LINX at Counter';
    case 'wipay_link':
      return 'Card Link (WiPay)';
  }
}

export function buildOrderWhatsappMessage(order: OrderRecord): string {
  const lines = [
    `Hello ${order.shopName}, new TriniCart request (${order.id})`,
    `Customer: ${order.customerName} (${order.customerPhone})`,
    `Type: ${
      order.fulfillmentType === 'pickup'
        ? 'Pickup'
        : order.fulfillmentType === 'delivery'
          ? `Local Delivery — ${order.deliveryAddress || 'Point Fortin'}`
          : `Appointment — ${order.preferredSlot || 'Flexible time'}`
    }`,
    '',
    'Items:',
    ...order.items.map(
      (i) => `- ${i.quantity}x ${i.name} (${formatTTD(i.priceTTD * i.quantity)})`
    ),
    order.deliveryFeeTTD > 0 ? `Delivery: ${formatTTD(order.deliveryFeeTTD)}` : '',
    `Total: ${formatTTD(order.totalTTD)}`,
    `Payment: ${paymentMethodLabel(order.paymentMethod)}`,
    order.notes ? `Note: ${order.notes}` : '',
  ].filter(Boolean);
  return lines.join('\n');
}

export function buildInvoiceWhatsappMessage(order: OrderRecord): string {
  const statusLine = order.paid
    ? 'Status: Paid — Thank you!'
    : `Status: Balance Due — ${formatTTD(order.totalTTD)}`;

  return [
    `Hi ${order.customerName},`,
    `Here is your invoice ${order.invoiceNumber} from ${order.shopName} (via TriniCart):`,
    '',
    ...order.items.map(
      (i) => `- ${i.quantity}x ${i.name}: ${formatTTD(i.priceTTD * i.quantity)}`
    ),
    order.deliveryFeeTTD > 0 ? `- Local Delivery: ${formatTTD(order.deliveryFeeTTD)}` : '',
    `Total: ${formatTTD(order.totalTTD)}`,
    statusLine,
    '',
    `Payment option: ${paymentMethodLabel(order.paymentMethod)}`,
    `Reply here to confirm or call ${order.shopPhone}.`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildShopPitchMessage(shop: DemoShop): string {
  const reviewLine =
    shop.reviews && shop.rating
      ? `I saw ${shop.name} has ${shop.reviews} Google reviews (${shop.rating} stars) on ${shop.address}, but no simple ordering website yet.`
      : `I noticed ${shop.name} on ${shop.address} doesn't have a simple ordering website yet.`;

  const actionLine =
    shop.kind === 'food'
      ? 'I put together a quick mobile website demo where customers can check your menu, place a pre-order, and link straight to TriniCart before the rush.'
      : shop.kind === 'grocery'
        ? 'I put together a standalone grocery website demo linked to TriniCart. Using my mobile shelf scanner, we can capture your top 50–100 everyday items with barcodes and prices fast—no giant upfront setup.'
        : 'I put together a quick mobile demo where clients can view your services and request a booking straight to your WhatsApp without back-and-forth DMs.';

  return [
    `Good day! Reaching out to ${shop.name} in Point Fortin.`,
    '',
    reviewLine,
    actionLine,
    '',
    'There is no upfront cost during a 30-day pilot—once we show real orders coming in, we can continue on a simple monthly plan. Can I stop by for 5 minutes during your slow hours this week to show you on my phone?',
  ].join('\n');
}

export function buildDirectoryPitchMessage(biz: DirectoryBusiness): string {
  const addr = biz.address ? ` at ${biz.address}` : ' in Point Fortin';
  return [
    `Good day! Reaching out to ${biz.name}${addr}.`,
    '',
    `I build simple mobile-first starter sites for Point Fortin businesses linked to TriniCart and WhatsApp—no complicated software to learn.`,
    `Idea for ${biz.name}: ${biz.opportunity}.`,
    '',
    'Would you be open to a quick 5-minute preview on my phone this week?',
  ].join('\n');
}

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  const diffMin = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  return `${diffDay}d ago`;
}

export function buildProofReportWhatsappMessage(params: {
  shopName: string;
  orderCount: number;
  totalRevenueTTD: number;
  paidRevenueTTD: number;
  whatsappClicks: number;
  triniCartClicks: number;
  mapClicks: number;
  trialDays: number;
  monthlyFeeTTD: number;
}): string {
  const {
    shopName,
    orderCount,
    totalRevenueTTD,
    paidRevenueTTD,
    whatsappClicks,
    triniCartClicks,
    mapClicks,
    trialDays,
    monthlyFeeTTD,
  } = params;

  const returnLine =
    monthlyFeeTTD > 0 && totalRevenueTTD >= monthlyFeeTTD
      ? `That already covers the proposed ${formatTTD(monthlyFeeTTD)}/month upkeep plan (${(totalRevenueTTD / monthlyFeeTTD).toFixed(1)}x return).`
      : `Proposed plan to keep everything hosted, updated, and linked to TriniCart: ${formatTTD(monthlyFeeTTD)}/month.`;

  return [
    `Hi ${shopName}, here is your ${trialDays}-day pilot activity summary from your website:`,
    '',
    `- Orders / booking requests captured: ${orderCount}`,
    `- Total value requested: ${formatTTD(totalRevenueTTD)} (${formatTTD(paidRevenueTTD)} marked paid)`,
    `- TriniCart / menu button taps: ${triniCartClicks}`,
    `- WhatsApp inquiry taps: ${whatsappClicks}`,
    `- Google Maps direction taps: ${mapClicks}`,
    '',
    returnLine,
    'If you would like to continue on a simple monthly agreement with updates and hosting included, let me know a quick time to chat this week!',
  ].join('\n');
}
