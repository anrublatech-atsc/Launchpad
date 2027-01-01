import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Search,
} from 'lucide-react';
import type { DirectoryBusiness, LeadStage, WaveGroup } from '../types';
import { OUTREACH_STRATEGIES } from '../data/pointFortinData';
import {
  buildDirectoryPitchMessage,
  buildWhatsappUrl,
  toWhatsappDigits,
} from '../utils';

interface DirectoryViewProps {
  businesses: DirectoryBusiness[];
  leadStages: Record<string, LeadStage>;
  onUpdateStage: (businessId: string, stage: LeadStage) => void;
  onOpenShopDemo: (shopId: string) => void;
}

const WAVE_TABS: { id: WaveGroup; label: string; subtitle: string }[] = [
  {
    id: 'wave1',
    label: 'Wave 1: Quick Wins',
    subtitle: 'Your 5 selected small-menu & booking shops to close first.',
  },
  {
    id: 'wave2',
    label: 'Wave 2: Next Up',
    subtitle: 'Social/WhatsApp boutiques, spas, and small spots to pitch once Wave 1 is live.',
  },
  {
    id: 'wave3',
    label: 'Wave 3: Hold',
    subtitle: 'Auto parts, hardware, supermarkets, and pharmacies with heavier catalogs — tackle after Odoo & revenue.',
  },
  {
    id: 'has_website',
    label: 'Existing Sites',
    subtitle: 'Local businesses that already run a website or online storefront.',
  },
];

export function DirectoryView({
  businesses,
  leadStages,
  onUpdateStage,
  onOpenShopDemo,
}: DirectoryViewProps) {
  const [activeWave, setActiveWave] = useState<WaveGroup>('wave1');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const waveBusinesses = businesses.filter((b) => b.wave === activeWave);
  const filtered = waveBusinesses.filter((b) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      b.name.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.sector.toLowerCase().includes(q) ||
      (b.address && b.address.toLowerCase().includes(q)) ||
      b.opportunity.toLowerCase().includes(q)
    );
  });

  const activeWaveMeta = WAVE_TABS.find((w) => w.id === activeWave)!;

  const handleCopyPitch = async (biz: DirectoryBusiness) => {
    const pitch = buildDirectoryPitchMessage(biz);
    try {
      await navigator.clipboard.writeText(pitch);
    } catch {
      // Ignore clipboard failures
    }
    setCopiedId(biz.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-8">
      {/* Header */}
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-medium text-[#525C56]">
          Point Fortin (Point 14) · {businesses.length} Businesses from Your Directory JSON
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141916] [text-wrap:balance]">
          Outreach Directory
        </h1>
        <p className="text-[15px] leading-relaxed text-[#525C56]">
          Sorted into three practical waves so you stay focused on the fastest
          paying clients first instead of getting bogged down in large catalogs.
        </p>
      </div>

      {/* Wave Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#EEF1EC] border border-[#DFE4DC] rounded-lg overflow-x-auto">
          {WAVE_TABS.map((tab) => {
            const count = businesses.filter((b) => b.wave === tab.id).length;
            const active = activeWave === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveWave(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#141916] shadow-xs'
                    : 'text-[#525C56] hover:text-[#141916]'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#737D77] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, street, or sector..."
            className="w-full sm:w-64 pl-9 pr-3 py-2 text-xs bg-white border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
          />
        </div>
      </div>

      <p className="text-sm text-[#525C56]">{activeWaveMeta.subtitle}</p>

      {/* Directory List */}
      <div className="bg-white border border-[#DFE4DC] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-2">
            <p className="font-display text-lg font-semibold text-[#141916]">
              No matching businesses
            </p>
            <p className="text-sm text-[#525C56]">
              Try a different search term or switch waves.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E9E2]">
            {filtered.map((biz) => {
              const stage =
                leadStages[biz.id] ??
                (biz.wave === 'wave3' ? 'on_hold' : 'not_contacted');
              const phoneDigits = toWhatsappDigits(biz.whatsapp || biz.phone);

              return (
                <div
                  key={biz.id}
                  className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAFBF9] transition-colors"
                >
                  <div className="space-y-1 min-w-0 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#525C56]">
                      <span>{biz.category}</span>
                      {biz.address && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{biz.address}</span>
                        </>
                      )}
                      {biz.rating && biz.reviews ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {biz.rating.toFixed(1)} ({biz.reviews} reviews)
                          </span>
                        </>
                      ) : null}
                      {biz.phone && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{biz.phone}</span>
                        </>
                      )}
                    </div>

                    <h2 className="font-display text-lg font-semibold text-[#141916]">
                      {biz.name}
                    </h2>

                    <p className="text-sm text-[#525C56]">{biz.opportunity}</p>

                    {biz.socialSummary && (
                      <p className="text-xs text-[#525C56]">
                        Current presence: {biz.socialSummary}
                      </p>
                    )}

                    {biz.website && (
                      <p className="text-xs font-mono text-[#525C56]">
                        Site: {biz.website}
                      </p>
                    )}

                    {biz.holdReason && (
                      <p className="text-xs text-[#B45309]">
                        Hold reason: {biz.holdReason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {biz.wave !== 'has_website' && (
                      <select
                        aria-label={`Outreach status for ${biz.name}`}
                        value={stage}
                        onChange={(e) =>
                          onUpdateStage(biz.id, e.target.value as LeadStage)
                        }
                        className="px-3 py-2 text-xs font-medium bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
                      >
                        <option value="not_contacted">Not Contacted</option>
                        <option value="demo_sent">Demo Sent</option>
                        <option value="meeting_booked">Meeting Booked</option>
                        <option value="paying_client">Paying Client</option>
                        <option value="on_hold">On Hold</option>
                      </select>
                    )}

                    {biz.demoShopId && (
                      <button
                        type="button"
                        onClick={() => onOpenShopDemo(biz.demoShopId!)}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-white bg-[#135D3B] hover:bg-[#0E472D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Open Demo
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {biz.wave !== 'has_website' && (
                      <button
                        type="button"
                        onClick={() => handleCopyPitch(biz)}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#141916] bg-white border border-[#DFE4DC] hover:bg-[#EEF1EC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copiedId === biz.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#135D3B]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Pitch
                          </>
                        )}
                      </button>
                    )}

                    {phoneDigits && biz.wave !== 'has_website' && (
                      <a
                        href={buildWhatsappUrl(
                          phoneDigits,
                          buildDirectoryPitchMessage(biz)
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#135D3B] bg-[#E6F0EB] hover:bg-[#D5E6DD] rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        WhatsApp
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Outreach strategies straight from attached JSON */}
      <div className="p-6 bg-[#EEF1EC] border border-[#DFE4DC] rounded-xl space-y-3">
        <h3 className="font-display text-base font-semibold text-[#141916]">
          Your Point Fortin outreach guidelines
        </h3>
        <ol className="space-y-2 text-sm text-[#525C56]">
          {OUTREACH_STRATEGIES.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="font-mono text-xs text-[#141916] mt-0.5 tabular-nums">
                0{idx + 1}.
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
