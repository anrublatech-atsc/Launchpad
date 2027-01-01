import { useState } from 'react';
import {
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  Minus,
  Phone,
  Plus,
} from 'lucide-react';
import type { CartItem, DemoShop, ShopEventType, ShopItem } from '../types';
import { buildTriniCartUrl, buildWhatsappUrl, formatTTD } from '../utils';

interface ShopWebsiteProps {
  shop: DemoShop;
  previewMode: 'desktop' | 'phone';
  cartItems: CartItem[];
  triniCartBaseUrl: string;
  linkMode: 'demo_drawer' | 'external_url';
  onAddItem: (shop: DemoShop, item: ShopItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onOpenCart: () => void;
  onTrackEvent?: (shopId: string, event: ShopEventType) => void;
}

function BrandArtwork({ shop }: { shop: DemoShop }) {
  const accent = shop.theme.bannerAccent;
  const ink = shop.theme.bannerInk;

  if (shop.id === 'paddys-roti-shop') {
    return (
      <svg viewBox="0 0 320 260" className="w-full h-full max-w-[300px]" aria-hidden="true">
        <circle cx="160" cy="130" r="106" stroke={accent} strokeWidth="1.5" fill="none" opacity="0.45" />
        <circle cx="160" cy="130" r="82" stroke={ink} strokeWidth="1" fill="none" opacity="0.2" strokeDasharray="4 6" />
        <circle cx="160" cy="130" r="54" fill={accent} opacity="0.16" />
        <path d="M98 138 Q160 88 222 138" stroke={accent} strokeWidth="2.5" fill="none" />
        <path d="M112 152 Q160 112 208 152" stroke={ink} strokeWidth="1.5" fill="none" opacity="0.55" />
        <text x="160" y="138" textAnchor="middle" fill={accent} fontSize="34" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
          PR
        </text>
        <text x="160" y="182" textAnchor="middle" fill={ink} fontSize="11" letterSpacing="2" opacity="0.7" fontFamily="IBM Plex Mono, monospace">
          12 AGARD RD
        </text>
      </svg>
    );
  }

  if (shop.id === 'souse-master') {
    return (
      <svg viewBox="0 0 320 260" className="w-full h-full max-w-[300px]" aria-hidden="true">
        <rect x="44" y="34" width="232" height="192" rx="16" stroke={accent} strokeWidth="1.5" fill="none" opacity="0.35" />
        <line x1="44" y1="176" x2="276" y2="176" stroke={accent} strokeWidth="1" opacity="0.35" />
        <path d="M96 122 C96 164 224 164 224 122 Z" stroke={accent} strokeWidth="2" fill={accent} fillOpacity="0.14" />
        <circle cx="132" cy="108" r="10" stroke={ink} strokeWidth="1.5" fill="none" opacity="0.55" />
        <circle cx="164" cy="102" r="13" stroke={accent} strokeWidth="1.5" fill="none" opacity="0.8" />
        <circle cx="192" cy="110" r="8" stroke={ink} strokeWidth="1.5" fill="none" opacity="0.45" />
        <text x="160" y="205" textAnchor="middle" fill={ink} fontSize="11" letterSpacing="2" opacity="0.72" fontFamily="IBM Plex Mono, monospace">
          GUAVA RD · THU–SUN
        </text>
      </svg>
    );
  }

  if (shop.id === 'trini-food-fantasy') {
    return (
      <svg viewBox="0 0 320 260" className="w-full h-full max-w-[300px]" aria-hidden="true">
        <path d="M74 226 V122 A86 86 0 0 1 246 122 V226 Z" stroke={accent} strokeWidth="1.5" fill={accent} fillOpacity="0.1" />
        <circle cx="160" cy="128" r="52" stroke={accent} strokeWidth="1.6" fill="none" opacity="0.7" />
        <path d="M124 134 H196" stroke={ink} strokeWidth="1.4" opacity="0.4" />
        <text x="160" y="136" textAnchor="middle" fill={accent} fontSize="30" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
          TF
        </text>
        <text x="160" y="208" textAnchor="middle" fill={ink} fontSize="10.5" letterSpacing="2" opacity="0.72" fontFamily="IBM Plex Mono, monospace">
          8–10 MAIN RD
        </text>
      </svg>
    );
  }

  if (shop.id === 'southern-food-basket') {
    return (
      <svg viewBox="0 0 320 260" className="w-full h-full max-w-[300px]" aria-hidden="true">
        <rect x="48" y="34" width="224" height="192" rx="18" stroke={accent} strokeWidth="1.4" fill="none" opacity="0.38" />
        <path d="M98 112 H222 L208 176 H112 Z" stroke={accent} strokeWidth="2" fill={accent} fillOpacity="0.12" />
        <path d="M126 112 C126 78 194 78 194 112" stroke={ink} strokeWidth="1.8" fill="none" opacity="0.6" />
        <line x1="128" y1="142" x2="192" y2="142" stroke={accent} strokeWidth="1.2" opacity="0.55" />
        <line x1="132" y1="158" x2="188" y2="158" stroke={accent} strokeWidth="1.2" opacity="0.45" />
        <text x="160" y="206" textAnchor="middle" fill={ink} fontSize="10.5" letterSpacing="1.8" opacity="0.72" fontFamily="IBM Plex Mono, monospace">
          MAIN RD · MARKET
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 260" className="w-full h-full max-w-[300px]" aria-hidden="true">
      <polygon points="160,28 264,130 160,232 56,130" stroke={accent} strokeWidth="1.4" fill="none" opacity="0.46" />
      <rect x="118" y="88" width="84" height="84" rx="10" stroke={ink} strokeWidth="1.2" fill={accent} fillOpacity="0.12" opacity="0.6" />
      <line x1="132" y1="112" x2="132" y2="148" stroke={ink} strokeWidth="2" opacity="0.6" />
      <line x1="142" y1="112" x2="142" y2="148" stroke={accent} strokeWidth="3" />
      <line x1="152" y1="112" x2="152" y2="148" stroke={ink} strokeWidth="1.5" opacity="0.6" />
      <line x1="160" y1="112" x2="160" y2="148" stroke={accent} strokeWidth="2" />
      <line x1="170" y1="112" x2="170" y2="148" stroke={ink} strokeWidth="3" opacity="0.55" />
      <line x1="180" y1="112" x2="180" y2="148" stroke={accent} strokeWidth="1.5" />
      <line x1="188" y1="112" x2="188" y2="148" stroke={ink} strokeWidth="2" opacity="0.6" />
      <text x="160" y="206" textAnchor="middle" fill={ink} fontSize="10" letterSpacing="1.6" opacity="0.72" fontFamily="IBM Plex Mono, monospace">
        GUAPO CAP DE VILLE
      </text>
    </svg>
  );
}

export function ShopWebsite({
  shop,
  previewMode,
  cartItems,
  triniCartBaseUrl,
  linkMode,
  onAddItem,
  onUpdateQty,
  onOpenCart,
  onTrackEvent,
}: ShopWebsiteProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const isPhone = previewMode === 'phone';
  const categories = [
    'All',
    ...Array.from(new Set(shop.items.map((item) => item.category))),
  ];
  const effectiveCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : 'All';
  const visibleItems =
    effectiveCategory === 'All'
      ? shop.items
      : shop.items.filter((i) => i.category === effectiveCategory);

  const baseClean = triniCartBaseUrl.trim().replace(/\/+$/, '');
  const useExternal = linkMode === 'external_url' && Boolean(baseClean);
  const storeExternalUrl = useExternal
    ? buildTriniCartUrl(baseClean, shop.slug)
    : '';

  const itemExternalUrl = (itemId: string) =>
    useExternal ? buildTriniCartUrl(baseClean, shop.slug, itemId) : '';

  const whatsappDirectUrl = buildWhatsappUrl(
    shop.whatsappDigits,
    `Hi ${shop.name}, I saw your website and would like to ask about ${
      shop.kind === 'grocery'
        ? 'a grocery pickup order.'
        : shop.kind === 'food'
          ? 'ordering today.'
          : 'booking an appointment.'
    }`
  );

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    shop.mapQuery
  )}`;

  const shopCartCount = cartItems
    .filter((c) => c.shopId === shop.id)
    .reduce((sum, c) => sum + c.quantity, 0);

  const shopCartSubtotal = cartItems
    .filter((c) => c.shopId === shop.id)
    .reduce((sum, c) => sum + c.priceTTD * c.quantity, 0);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(`site-${shop.id}-${sectionId}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="transition-colors duration-200"
      style={{
        backgroundColor: shop.theme.pageBg,
        color: shop.theme.inkColor,
      }}
    >
      {/* Standalone Website Header */}
      <div
        className={`flex items-center justify-between gap-4 border-b ${
          isPhone ? 'px-5 py-3.5' : 'px-8 lg:px-12 py-4'
        }`}
        style={{
          backgroundColor: shop.theme.surfaceBg,
          borderColor: shop.theme.borderColor,
        }}
      >
        <span
          className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
          style={{ color: shop.theme.inkColor }}
        >
          {shop.shortName}
        </span>

        {!isPhone && (
          <div
            className="hidden sm:flex items-center gap-6 text-sm font-medium"
            style={{ color: shop.theme.mutedColor }}
          >
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:opacity-100 opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('menu')}
              className="hover:opacity-100 opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {shop.kind === 'grocery'
                ? 'Essentials'
                : shop.kind === 'food'
                  ? 'Menu'
                  : 'Services'}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('visit')}
              className="hover:opacity-100 opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              Hours &amp; Location
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="hover:opacity-100 opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              FAQ
            </button>
          </div>
        )}

        {useExternal ? (
          <a
            href={storeExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onTrackEvent?.(shop.id, 'trinicart')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
            style={{
              backgroundColor: shop.theme.accentHex,
              color: shop.theme.ctaTextColor,
            }}
          >
            TriniCart
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => {
              onTrackEvent?.(shop.id, 'menu');
              scrollToSection('menu');
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: shop.theme.accentHex,
              color: shop.theme.ctaTextColor,
            }}
          >
            {shop.kind === 'grocery'
              ? 'View Basket'
              : shop.kind === 'food'
                ? 'View Menu'
                : 'View Services'}
          </button>
        )}
      </div>

      {/* Hero Section */}
      <section
        className={`relative overflow-hidden ${
          isPhone ? 'px-5 py-10' : 'px-8 lg:px-12 py-14 lg:py-16'
        }`}
        style={{ backgroundColor: shop.theme.bannerBg }}
      >
        <div
          className={`grid gap-8 items-center ${
            isPhone ? 'grid-cols-1' : 'lg:grid-cols-12'
          }`}
        >
          <div className={`${isPhone ? '' : 'lg:col-span-7'} space-y-5`}>
            <div
              className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium"
              style={{ color: shop.theme.bannerAccent }}
            >
              <span>{shop.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{shop.address}</span>
              {shop.rating && shop.reviews ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {shop.rating.toFixed(1)} stars ({shop.reviews} reviews)
                  </span>
                </>
              ) : null}
            </div>

            <h2
              className={`font-display font-semibold tracking-tight leading-[1.08] [text-wrap:balance] ${
                isPhone ? 'text-3xl' : 'text-4xl lg:text-5xl'
              }`}
              style={{ color: shop.theme.bannerInk }}
            >
              {shop.name}
            </h2>

            <p
              className="text-[15px] leading-relaxed max-w-xl"
              style={{ color: shop.theme.bannerSub }}
            >
              {shop.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {useExternal ? (
                <a
                  href={storeExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onTrackEvent?.(shop.id, 'trinicart')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: shop.theme.bannerAccent,
                    color: '#141916',
                  }}
                >
                  {shop.heroCtaLabel}
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onTrackEvent?.(shop.id, 'trinicart');
                    scrollToSection('menu');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: shop.theme.bannerAccent,
                    color: '#141916',
                  }}
                >
                  {shop.heroCtaLabel}
                </button>
              )}

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackEvent?.(shop.id, 'whatsapp')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border transition-opacity hover:opacity-85 whitespace-nowrap shrink-0"
                style={{
                  borderColor: `${shop.theme.bannerInk}40`,
                  color: shop.theme.bannerInk,
                }}
              >
                {shop.whatsappDigits ? `WhatsApp ${shop.phone}` : 'Share on WhatsApp'}
              </a>
            </div>
          </div>

          {!isPhone && (
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <BrandArtwork shop={shop} />
            </div>
          )}
        </div>
      </section>

      {/* Highlights Strip */}
      <section
        className={`border-b ${isPhone ? 'px-5 py-8' : 'px-8 lg:px-12 py-10'}`}
        style={{
          backgroundColor: shop.theme.surfaceBg,
          borderColor: shop.theme.borderColor,
        }}
      >
        <div
          className={`grid gap-6 ${
            isPhone ? 'grid-cols-1' : 'md:grid-cols-3 md:gap-8'
          }`}
        >
          {shop.highlights.map((hl) => (
            <div key={hl.title} className="space-y-1.5">
              <p
                className="text-xs font-medium"
                style={{ color: shop.theme.accentHex }}
              >
                {hl.label}
              </p>
              <h3 className="font-display text-lg font-semibold leading-snug">
                {hl.title}
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: shop.theme.mutedColor }}
              >
                {hl.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* About / Story Section */}
      <section
        id={`site-${shop.id}-about`}
        className={`${isPhone ? 'px-5 py-10' : 'px-8 lg:px-12 py-12'}`}
      >
        <div
          className={`grid gap-8 items-start ${
            isPhone ? 'grid-cols-1' : 'lg:grid-cols-12'
          }`}
        >
          <div className={isPhone ? 'space-y-3' : 'lg:col-span-7 space-y-3'}>
            <p
              className="text-xs font-medium"
              style={{ color: shop.theme.accentHex }}
            >
              {shop.storyEyebrow}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight [text-wrap:balance]">
              {shop.storyTitle}
            </h3>
            <div
              className="space-y-3 text-[15px] leading-relaxed max-w-2xl"
              style={{ color: shop.theme.mutedColor }}
            >
              {shop.storyParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          <div
            className={`${isPhone ? '' : 'lg:col-span-5'} p-6 rounded-xl border space-y-2`}
            style={{
              backgroundColor: shop.theme.surfaceBg,
              borderColor: shop.theme.borderColor,
            }}
          >
            <p
              className="text-xs font-medium"
              style={{ color: shop.theme.accentHex }}
            >
              Good to know
            </p>
            <h4 className="font-display text-lg font-semibold">
              {shop.specialNoteTitle}
            </h4>
            <p
              className="text-sm leading-relaxed"
              style={{ color: shop.theme.mutedColor }}
            >
              {shop.specialNoteBody}
            </p>
          </div>
        </div>
      </section>

      {/* Full Menu / Services Section */}
      <section
        id={`site-${shop.id}-menu`}
        className={`border-y ${isPhone ? 'px-5 py-10' : 'px-8 lg:px-12 py-12'}`}
        style={{
          backgroundColor: shop.theme.surfaceBg,
          borderColor: shop.theme.borderColor,
        }}
      >
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <p
                className="text-xs font-medium"
                style={{ color: shop.theme.accentHex }}
              >
                {shop.kind === 'grocery'
                  ? 'Starter Essentials Catalog'
                  : shop.kind === 'food'
                    ? 'Daily Menu'
                    : 'Service Price List'}{' '}
                · {shop.priceRangeLabel}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                {shop.kind === 'grocery'
                  ? 'Build your basket on TriniCart'
                  : shop.kind === 'food'
                    ? 'Order ahead via TriniCart'
                    : 'Browse & book via TriniCart'}
              </h3>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {categories.map((cat) => {
                const active = cat === effectiveCategory;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className="px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? shop.theme.inkColor : 'transparent',
                      color: active ? '#FFFFFF' : shop.theme.mutedColor,
                      border: `1px solid ${active ? shop.theme.inkColor : shop.theme.borderColor}`,
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`grid gap-5 ${
              isPhone ? 'grid-cols-1' : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {visibleItems.map((item) => {
              const existing = cartItems.find((c) => c.itemId === item.id);
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between p-5 rounded-xl border"
                  style={{
                    backgroundColor: shop.theme.pageBg,
                    borderColor: shop.theme.borderColor,
                  }}
                >
                  <div className="space-y-2">
                    <div
                      className="flex items-center justify-between gap-2 text-xs"
                      style={{ color: shop.theme.mutedColor }}
                    >
                      <span>{item.category}</span>
                      <span>{item.meta}</span>
                    </div>
                    <h4 className="font-display text-lg font-semibold leading-snug">
                      {item.name}
                    </h4>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: shop.theme.mutedColor }}
                    >
                      {item.description}
                    </p>
                    {item.barcode && (
                      <p
                        className="text-[11px] font-mono tabular-nums pt-0.5"
                        style={{ color: shop.theme.mutedColor }}
                      >
                        Barcode: {item.barcode}
                      </p>
                    )}
                  </div>

                  <div
                    className="flex items-center justify-between gap-3 pt-4 mt-5 border-t"
                    style={{ borderColor: shop.theme.borderColor }}
                  >
                    <span className="font-mono text-base font-semibold tabular-nums">
                      {formatTTD(item.priceTTD)}
                    </span>

                    {useExternal ? (
                      <a
                        href={itemExternalUrl(item.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onTrackEvent?.(shop.id, 'trinicart')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
                        style={{
                          backgroundColor: shop.theme.accentHex,
                          color: shop.theme.ctaTextColor,
                        }}
                      >
                        {shop.kind === 'grocery'
                          ? 'Order'
                          : shop.kind === 'food'
                            ? 'Order'
                            : 'Book'}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : existing ? (
                      <div
                        className="inline-flex items-center gap-1 rounded-lg p-0.5 bg-white border"
                        style={{ borderColor: shop.theme.borderColor }}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Remove one ${item.name}`}
                          className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-black/5 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono text-xs font-semibold tabular-nums">
                          {existing.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Add one more ${item.name}`}
                          className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-black/5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onTrackEvent?.(shop.id, 'trinicart');
                          onAddItem(shop, item);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 cursor-pointer"
                        style={{
                          backgroundColor: shop.theme.accentHex,
                          color: shop.theme.ctaTextColor,
                        }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {shop.kind === 'salon' ? 'Book' : 'Add'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dedicated TriniCart handoff strip */}
          <div
            className="pt-5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ borderColor: shop.theme.borderColor }}
          >
            <div className="space-y-0.5">
              <p className="text-sm font-medium">
                {shop.kind === 'salon'
                  ? 'Ready to request your appointment?'
                  : shop.kind === 'grocery'
                    ? 'Ready to send your grocery basket?'
                    : 'Ready to place a pickup or delivery order?'}
              </p>
              <p className="text-xs" style={{ color: shop.theme.mutedColor }}>
                Checkout and local delivery run on TriniCart — linked directly from {shop.name}.
              </p>
            </div>
            {useExternal ? (
              <a
                href={storeExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackEvent?.(shop.id, 'trinicart')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: shop.theme.accentHex,
                  color: shop.theme.ctaTextColor,
                }}
              >
                Open TriniCart
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : shopCartCount > 0 ? (
              <button
                type="button"
                onClick={onOpenCart}
                className="px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                style={{
                  backgroundColor: shop.theme.accentHex,
                  color: shop.theme.ctaTextColor,
                }}
              >
                Preview Cart ({shopCartCount} · {formatTTD(shopCartSubtotal)})
              </button>
            ) : (
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackEvent?.(shop.id, 'whatsapp')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0"
                style={{
                  borderColor: shop.theme.borderColor,
                  color: shop.theme.inkColor,
                }}
              >
                Order via WhatsApp
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Hours, Location & Contact */}
      <section
        id={`site-${shop.id}-visit`}
        className={`${isPhone ? 'px-5 py-10' : 'px-8 lg:px-12 py-12'}`}
      >
        <div
          className={`grid gap-6 ${
            isPhone ? 'grid-cols-1' : 'md:grid-cols-2'
          }`}
        >
          <div
            className="p-6 rounded-xl border space-y-4"
            style={{
              backgroundColor: shop.theme.surfaceBg,
              borderColor: shop.theme.borderColor,
            }}
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" style={{ color: shop.theme.accentHex }} />
              <h3 className="font-display text-lg font-semibold">Opening Hours</h3>
            </div>
            <dl className="divide-y text-sm" style={{ borderColor: shop.theme.borderColor }}>
              {shop.hoursDetail.map((row) => (
                <div
                  key={row.days}
                  className="py-2.5 flex items-center justify-between gap-4"
                >
                  <dt style={{ color: shop.theme.mutedColor }}>{row.days}</dt>
                  <dd className="font-mono text-xs font-medium tabular-nums">
                    {row.time}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div
            className="p-6 rounded-xl border space-y-4 flex flex-col justify-between"
            style={{
              backgroundColor: shop.theme.surfaceBg,
              borderColor: shop.theme.borderColor,
            }}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" style={{ color: shop.theme.accentHex }} />
                <h3 className="font-display text-lg font-semibold">Visit or Contact</h3>
              </div>
              <p className="text-sm font-medium">{shop.address}</p>
              <p className="text-sm" style={{ color: shop.theme.mutedColor }}>
                {shop.pickupNote}
              </p>
              <p className="font-mono text-sm flex items-center gap-2 tabular-nums">
                <Phone className="w-3.5 h-3.5" style={{ color: shop.theme.accentHex }} />
                {shop.phone}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackEvent?.(shop.id, 'whatsapp')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: shop.theme.accentHex,
                  color: shop.theme.ctaTextColor,
                }}
              >
                Message on WhatsApp
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackEvent?.(shop.id, 'maps')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0"
                style={{
                  borderColor: shop.theme.borderColor,
                  color: shop.theme.inkColor,
                }}
              >
                Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section
        id={`site-${shop.id}-faq`}
        className={`border-t ${isPhone ? 'px-5 py-10' : 'px-8 lg:px-12 py-12'}`}
        style={{
          backgroundColor: shop.theme.surfaceBg,
          borderColor: shop.theme.borderColor,
        }}
      >
        <div className="max-w-3xl space-y-5">
          <div className="space-y-1">
            <p
              className="text-xs font-medium"
              style={{ color: shop.theme.accentHex }}
            >
              Quick Answers
            </p>
            <h3 className="font-display text-2xl font-semibold">
              Frequently Asked Questions
            </h3>
          </div>

          <div
            className="divide-y border-y"
            style={{ borderColor: shop.theme.borderColor }}
          >
            {shop.faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm font-medium">{item.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      style={{ color: shop.theme.mutedColor }}
                    />
                  </button>
                  {isOpen && (
                    <p
                      className="mt-2.5 text-sm leading-relaxed"
                      style={{ color: shop.theme.mutedColor }}
                    >
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Standalone Website Footer */}
      <footer
        className={`border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
          isPhone ? 'px-5 py-6' : 'px-8 lg:px-12 py-6'
        }`}
        style={{
          backgroundColor: shop.theme.pageBg,
          borderColor: shop.theme.borderColor,
          color: shop.theme.mutedColor,
        }}
      >
        <span>
          {shop.name} · {shop.address} · {shop.phone}
        </span>
        <span>
          TriniCart link:{' '}
          <span className="font-mono">
            {useExternal ? storeExternalUrl : `/?store=${shop.slug}`}
          </span>
        </span>
      </footer>
    </div>
  );
}
