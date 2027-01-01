import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Link2,
  Monitor,
  Smartphone,
  ShoppingBag,
} from 'lucide-react';
import type { CartItem, DemoShop, ShopEventType, ShopItem } from '../types';
import {
  buildShopPitchMessage,
  buildWhatsappUrl,
  exportShopCatalogCsv,
} from '../utils';
import { ShopWebsite } from './ShopWebsite';

interface StorefrontViewProps {
  shops: DemoShop[];
  activeShopId: string;
  onSelectShop: (shopId: string) => void;
  cartItems: CartItem[];
  triniCartBaseUrl: string;
  linkMode: 'demo_drawer' | 'external_url';
  onOpenLinkSettings: () => void;
  onAddItem: (shop: DemoShop, item: ShopItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onOpenCart: () => void;
  onTrackEvent: (shopId: string, event: ShopEventType) => void;
}

export function StorefrontView({
  shops,
  activeShopId,
  onSelectShop,
  cartItems,
  triniCartBaseUrl,
  linkMode,
  onOpenLinkSettings,
  onAddItem,
  onUpdateQty,
  onOpenCart,
  onTrackEvent,
}: StorefrontViewProps) {
  const [previewMode, setPreviewMode] = useState<'desktop' | 'phone'>('desktop');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeShop = shops.find((s) => s.id === activeShopId) ?? shops[0];
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const handleCopyPitch = async () => {
    const pitch = buildShopPitchMessage(activeShop);
    try {
      await navigator.clipboard.writeText(pitch);
    } catch {
      // Clipboard may be restricted
    }
    setCopiedId(activeShop.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  const pitchWhatsappHref = buildWhatsappUrl(
    activeShop.whatsappDigits,
    buildShopPitchMessage(activeShop)
  );

  const linkActiveLabel =
    linkMode === 'external_url' && triniCartBaseUrl
      ? `Linked to ${triniCartBaseUrl.replace(/^https?:\/\//, '')}`
      : 'Preview mode (no external URL set yet)';

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-6">
      {/* Studio Heading */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-[#525C56]">
            3 Food Outlets · 2 Anchor Groceries · Point Fortin (Point 14)
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141916] [text-wrap:balance]">
            Client websites ready to link to TriniCart
          </h1>
          <p className="text-[15px] leading-relaxed text-[#525C56]">
            Each business has its own full website with brand styling, story, menu
            or services, hours, location, FAQ, and direct WhatsApp + TriniCart
            ordering links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Preview size"
            className="inline-flex items-center p-1 bg-[#EEF1EC] border border-[#DFE4DC] rounded-lg"
          >
            <button
              type="button"
              onClick={() => setPreviewMode('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                previewMode === 'desktop'
                  ? 'bg-white text-[#141916] shadow-xs'
                  : 'text-[#525C56] hover:text-[#141916]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('phone')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                previewMode === 'phone'
                  ? 'bg-white text-[#141916] shadow-xs'
                  : 'text-[#525C56] hover:text-[#141916]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Phone
            </button>
          </div>

          {linkMode === 'demo_drawer' && (
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#141916] bg-white border border-[#DFE4DC] hover:bg-[#EEF1EC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">
                Preview Cart{cartCount > 0 ? ` (${cartCount})` : ''}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* 5-Website Picker */}
      <div className="border-b border-[#DFE4DC] overflow-x-auto">
        <div
          role="tablist"
          aria-label="5 Point Fortin client websites"
          className="flex items-center gap-2 pb-3 min-w-max"
        >
          {shops.map((shop, idx) => {
            const isSelected = shop.id === activeShop.id;
            return (
              <button
                key={shop.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => onSelectShop(shop.id)}
                className={`px-4 py-2.5 text-left rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#141916] text-white border-[#141916]'
                    : 'bg-white text-[#141916] border-[#DFE4DC] hover:border-[#BFC8BC]'
                }`}
              >
                <span className="font-mono text-xs opacity-70 mr-2 tabular-nums">
                  0{idx + 1}
                </span>
                <span className="text-sm font-medium">{shop.shortName}</span>
                <span
                  className={`text-xs ml-2 ${
                    isSelected ? 'text-[#C8D1CC]' : 'text-[#525C56]'
                  }`}
                >
                  · {shop.kind === 'grocery' ? 'Grocery' : shop.kind === 'food' ? 'Food' : 'Beauty'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Outreach & TriniCart Link Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-3.5 px-5 bg-white border border-[#DFE4DC] rounded-xl">
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#525C56]">
            <span className="font-medium text-[#141916]">
              TriniCart link: <span className="font-mono">/?store={activeShop.slug}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{linkActiveLabel}</span>
          </div>
          <p className="text-xs text-[#525C56]">{activeShop.pitchHook}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => exportShopCatalogCsv(activeShop)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#141916] bg-[#F6F7F4] hover:bg-[#EEF1EC] border border-[#DFE4DC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onOpenLinkSettings}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#141916] bg-[#F6F7F4] hover:bg-[#EEF1EC] border border-[#DFE4DC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5" />
            Configure Link
          </button>
          <button
            type="button"
            onClick={handleCopyPitch}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#141916] bg-[#F6F7F4] hover:bg-[#EEF1EC] border border-[#DFE4DC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedId === activeShop.id ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#135D3B]" />
                Pitch Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Pitch
              </>
            )}
          </button>
          <a
            href={pitchWhatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#135D3B] bg-[#E6F0EB] hover:bg-[#D5E6DD] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {activeShop.whatsappDigits ? 'WhatsApp Owner' : 'Share Pitch'}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Standalone Client Website Preview Frame */}
      <div
        className={`mx-auto transition-all duration-200 ${
          previewMode === 'phone'
            ? 'max-w-[404px] border border-[#141916]/15 rounded-[28px] p-2.5 bg-[#141916] shadow-xl'
            : 'w-full'
        }`}
      >
        <div
          className={`overflow-hidden ${
            previewMode === 'phone'
              ? 'rounded-[20px] max-h-[82vh] overflow-y-auto'
              : 'rounded-2xl border border-[#DFE4DC]'
          }`}
        >
          {/* Minimal browser chrome strip showing the client's future domain */}
          <div className="px-4 py-2 bg-[#EEF1EC] border-b border-[#DFE4DC] flex items-center justify-between gap-3 text-[11px] text-[#525C56]">
            <span className="font-mono truncate">
              https://{activeShop.slug}.tt
            </span>
            <span className="whitespace-nowrap shrink-0">
              Links to TriniCart
            </span>
          </div>

          <ShopWebsite
            shop={activeShop}
            previewMode={previewMode}
            cartItems={cartItems}
            triniCartBaseUrl={triniCartBaseUrl}
            linkMode={linkMode}
            onAddItem={onAddItem}
            onUpdateQty={onUpdateQty}
            onOpenCart={onOpenCart}
            onTrackEvent={onTrackEvent}
          />
        </div>
      </div>
    </div>
  );
}
