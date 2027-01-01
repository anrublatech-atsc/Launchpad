import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Link2, X } from 'lucide-react';
import type { DemoShop } from '../types';
import { buildTriniCartUrl, exportShopCatalogCsv } from '../utils';

interface LinkSettingsModalProps {
  open: boolean;
  onClose: () => void;
  triniCartBaseUrl: string;
  onSaveBaseUrl: (url: string) => void;
  linkMode: 'demo_drawer' | 'external_url';
  onChangeLinkMode: (mode: 'demo_drawer' | 'external_url') => void;
  shops: DemoShop[];
}

export function LinkSettingsModal({
  open,
  onClose,
  triniCartBaseUrl,
  onSaveBaseUrl,
  linkMode,
  onChangeLinkMode,
  shops,
}: LinkSettingsModalProps) {
  const [draftUrl, setDraftUrl] = useState(triniCartBaseUrl);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  if (!open) return null;

  const previewBase = draftUrl.trim().replace(/\/+$/, '') || 'https://trinicart.example';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveBaseUrl(draftUrl.trim().replace(/\/+$/, ''));
    onClose();
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard error
    }
    setCopiedSlug(id);
    window.setTimeout(() => setCopiedSlug(null), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="TriniCart link configuration"
    >
      <div className="w-full max-w-2xl bg-white border border-[#DFE4DC] rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#DFE4DC] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Link2 className="w-5 h-5 text-[#135D3B]" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#141916]">
                Link to Your TriniCart App
              </h2>
              <p className="text-xs text-[#525C56]">
                Matches your static Cloudflare Pages SPA (root `/` + `?store=` query link)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[#525C56] hover:bg-[#EEF1EC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-6">
          {/* Behavior Toggle */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#525C56]">
              Button behavior for &ldquo;Order / Book on TriniCart&rdquo;
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeLinkMode('external_url')}
                className={`p-3.5 text-left rounded-xl border transition-colors cursor-pointer ${
                  linkMode === 'external_url'
                    ? 'bg-[#E6F0EB] border-[#135D3B] text-[#141916]'
                    : 'bg-[#FAFBF9] border-[#DFE4DC] text-[#525C56] hover:text-[#141916]'
                }`}
              >
                <span className="block text-sm font-medium text-[#141916]">
                  External TriniCart URL
                </span>
                <span className="block text-xs text-[#525C56] mt-0.5">
                  Opens your live Cloudflare Pages TriniCart app in a new tab.
                </span>
              </button>
              <button
                type="button"
                onClick={() => onChangeLinkMode('demo_drawer')}
                className={`p-3.5 text-left rounded-xl border transition-colors cursor-pointer ${
                  linkMode === 'demo_drawer'
                    ? 'bg-[#E6F0EB] border-[#135D3B] text-[#141916]'
                    : 'bg-[#FAFBF9] border-[#DFE4DC] text-[#525C56] hover:text-[#141916]'
                }`}
              >
                <span className="block text-sm font-medium text-[#141916]">
                  Local Preview Cart
                </span>
                <span className="block text-xs text-[#525C56] mt-0.5">
                  Fallback drawer for walk-in demos when offline or no URL is set.
                </span>
              </button>
            </div>
          </div>

          {/* Base URL Input */}
          <div className="space-y-1.5">
            <label
              htmlFor="trinicart-base-url"
              className="block text-xs font-medium text-[#525C56]"
            >
              TriniCart Deployed URL (Cloudflare Pages / custom domain)
            </label>
            <input
              id="trinicart-base-url"
              type="url"
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              placeholder="https://trinicart.example"
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
            />
            <p className="text-xs text-[#525C56] leading-relaxed">
              Query links (<span className="font-mono">/?store=slug</span>) load your root SPA safely with zero 404s on Cloudflare Pages. Whenever you are ready, TriniCart can read <span className="font-mono">URLSearchParams</span> to jump straight to that store.
            </p>
          </div>

          {/* Generated Deep Links + CSV Export Bridge */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#525C56]">
                Store links &amp; CSV export (for TriniCart Store → Import CSV)
              </p>
            </div>
            <div className="border border-[#DFE4DC] rounded-xl divide-y divide-[#E5E9E2] overflow-hidden">
              {shops.map((shop) => {
                const url = buildTriniCartUrl(previewBase, shop.slug);
                return (
                  <div
                    key={shop.id}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#FAFBF9]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#141916]">{shop.name}</p>
                      <p className="text-xs font-mono text-[#525C56] truncate">
                        {url}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => exportShopCatalogCsv(shop)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#141916] bg-white border border-[#DFE4DC] hover:bg-[#EEF1EC] rounded-md cursor-pointer"
                        title={`Export ${shop.name} items as CSV`}
                      >
                        <Download className="w-3.5 h-3.5" />
                        CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(url, shop.slug)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#141916] bg-white border border-[#DFE4DC] hover:bg-[#EEF1EC] rounded-md cursor-pointer"
                      >
                        {copiedSlug === shop.slug ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#135D3B]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                      {draftUrl.trim() && (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-[#135D3B] hover:bg-[#E6F0EB] rounded-md"
                          aria-label={`Open ${shop.name} TriniCart link`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 bg-[#EEF1EC] border border-[#DFE4DC] rounded-xl text-xs text-[#525C56] leading-relaxed">
            <span className="font-semibold text-[#141916]">Using your shelf scanner:</span>{' '}
            Your TriniCart README also includes <span className="font-mono">/scanner.html</span> for barcode &amp; photo capture. Once you export real prices from any store, bake the approved CSV into TriniCart&rsquo;s <span className="font-mono">Store → Import CSV</span> while keeping these websites focused purely on brand, menu, hours, and linking into TriniCart.
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E9E2]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#525C56] hover:text-[#141916] bg-white border border-[#DFE4DC] rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-medium text-white bg-[#135D3B] hover:bg-[#0E472D] rounded-lg cursor-pointer"
            >
              Save Link Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
