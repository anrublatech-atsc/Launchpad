import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Plus,
  RotateCcw,
} from 'lucide-react';
import type {
  DemoShop,
  OrderRecord,
  PilotConfig,
  PilotStatus,
  ShopEventCounts,
} from '../types';
import {
  buildProofReportWhatsappMessage,
  buildWhatsappUrl,
  exportProofOrdersCsv,
  formatTTD,
} from '../utils';

interface ProofReportViewProps {
  shops: DemoShop[];
  orders: OrderRecord[];
  eventCounts: Record<string, ShopEventCounts>;
  pilotConfigs: Record<string, PilotConfig>;
  onUpdatePilotConfig: (shopId: string, patch: Partial<PilotConfig>) => void;
  onLogAttributedOrder: (order: OrderRecord) => void;
  onResetEvents: () => void;
}

const PILOT_STATUS_LABELS: Record<PilotStatus, string> = {
  free_pilot: 'Free Pilot',
  proof_ready: 'Ready to Pitch Contract',
  signed_contract: 'Signed Monthly Plan',
  paused: 'Paused',
};

const EMPTY_COUNTS: ShopEventCounts = {
  menu: 0,
  trinicart: 0,
  whatsapp: 0,
  maps: 0,
};

export function ProofReportView({
  shops,
  orders,
  eventCounts,
  pilotConfigs,
  onUpdatePilotConfig,
  onLogAttributedOrder,
  onResetEvents,
}: ProofReportViewProps) {
  const [selectedShopId, setSelectedShopId] = useState<string>(shops[0].id);
  const [copiedReport, setCopiedReport] = useState(false);

  // Quick form to log a phone/walk-in order that came from the website
  const [logName, setLogName] = useState('');
  const [logAmount, setLogAmount] = useState('');
  const [logNote, setLogNote] = useState('');
  const [logPaid, setLogPaid] = useState(true);

  const selectedShop = shops.find((s) => s.id === selectedShopId) ?? shops[0];
  const shopOrders = orders.filter((o) => o.shopId === selectedShop.id);
  const shopEvents = eventCounts[selectedShop.id] ?? EMPTY_COUNTS;
  const pilot = pilotConfigs[selectedShop.id] ?? {
    status: 'free_pilot',
    startDate: new Date().toISOString().slice(0, 10),
    trialDays: 90,
    revenueGoalTTD: selectedShop.kind === 'grocery' ? 4500 : 2500,
    monthlyFeeTTD: selectedShop.kind === 'grocery' ? 450 : 300,
    domainOwner: 'you',
  };

  const startMs = new Date(`${pilot.startDate}T00:00:00`).getTime();
  const reviewDate = new Date(
    (Number.isFinite(startMs) ? startMs : Date.now()) + pilot.trialDays * 86400000
  );
  const reviewDateLabel = reviewDate.toLocaleDateString('en-TT', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const daysRemaining = Math.max(
    0,
    Math.ceil((reviewDate.getTime() - Date.now()) / 86400000)
  );

  const totalRevenue = shopOrders.reduce((sum, o) => sum + o.totalTTD, 0);
  const paidRevenue = shopOrders
    .filter((o) => o.paid)
    .reduce((sum, o) => sum + o.totalTTD, 0);
  const totalTaps =
    shopEvents.menu +
    shopEvents.trinicart +
    shopEvents.whatsapp +
    shopEvents.maps;

  const goalPct =
    pilot.revenueGoalTTD <= 0
      ? 100
      : Math.min(100, Math.round((totalRevenue / pilot.revenueGoalTTD) * 100));

  const roiMultiple =
    pilot.monthlyFeeTTD > 0 ? totalRevenue / pilot.monthlyFeeTTD : 0;

  const reportMessage = buildProofReportWhatsappMessage({
    shopName: selectedShop.name,
    orderCount: shopOrders.length,
    totalRevenueTTD: totalRevenue,
    paidRevenueTTD: paidRevenue,
    whatsappClicks: shopEvents.whatsapp,
    triniCartClicks: shopEvents.trinicart + shopEvents.menu,
    mapClicks: shopEvents.maps,
    trialDays: pilot.trialDays,
    monthlyFeeTTD: pilot.monthlyFeeTTD,
  });

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(reportMessage);
    } catch {
      // Ignore clipboard failure
    }
    setCopiedReport(true);
    window.setTimeout(() => setCopiedReport(false), 2000);
  };

  const handleLogOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(logAmount);
    if (!Number.isFinite(amount) || amount <= 0) return;

    const num = Math.floor(2000 + Math.random() * 7900);
    const entry: OrderRecord = {
      id: `TC-${num}`,
      invoiceNumber: `INV-2026-${num}`,
      shopId: selectedShop.id,
      shopName: selectedShop.name,
      shopPhone: selectedShop.phone,
      shopWhatsappDigits: selectedShop.whatsappDigits,
      customerName: logName.trim() || 'Website Customer',
      customerPhone: selectedShop.phone,
      fulfillmentType: selectedShop.kind === 'salon' ? 'appointment' : 'pickup',
      paymentMethod: 'cash',
      notes: logNote.trim() || 'Logged manually during free pilot.',
      items: [
        {
          name:
            selectedShop.kind === 'salon'
              ? 'Booked service via website'
              : 'Attributed order via website',
          quantity: 1,
          priceTTD: amount,
        },
      ],
      subtotalTTD: amount,
      deliveryFeeTTD: 0,
      totalTTD: amount,
      status: logPaid ? 'fulfilled' : 'approved',
      paid: logPaid,
      createdAt: new Date().toISOString(),
      source: 'demo_checkout',
    };

    onLogAttributedOrder(entry);
    setLogName('');
    setLogAmount('');
    setLogNote('');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-[#525C56]">
            Prove Value First · Free Pilot to Monthly Contract
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141916] [text-wrap:balance]">
            Client Proof Report
          </h1>
          <p className="text-[15px] leading-relaxed text-[#525C56]">
            Tracks real button taps from each website plus orders logged in your
            Owner Desk—so you can show an owner exact TT$ results before asking
            for a monthly contract.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetEvents}
          className="self-start md:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#525C56] hover:text-[#141916] bg-white border border-[#DFE4DC] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Tap Counters
        </button>
      </div>

      {/* 5-Shop Overview Strip */}
      <div className="bg-white border border-[#DFE4DC] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#E5E9E2] bg-[#FAFBF9] text-xs font-medium text-[#525C56]">
                <th className="py-3 px-5">Business</th>
                <th className="py-3 px-4">Pilot Stage</th>
                <th className="py-3 px-4 text-right">Orders</th>
                <th className="py-3 px-4 text-right">Revenue (TT$)</th>
                <th className="py-3 px-4 text-right">Site Taps</th>
                <th className="py-3 px-5 text-right">Proposed Plan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9E2] text-sm">
              {shops.map((shop) => {
                const sOrders = orders.filter((o) => o.shopId === shop.id);
                const sRev = sOrders.reduce((sum, o) => sum + o.totalTTD, 0);
                const sEv = eventCounts[shop.id] ?? EMPTY_COUNTS;
                const sTaps = sEv.menu + sEv.trinicart + sEv.whatsapp + sEv.maps;
                const sPilot = pilotConfigs[shop.id];
                const isSelected = shop.id === selectedShop.id;
                return (
                  <tr
                    key={shop.id}
                    onClick={() => setSelectedShopId(shop.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#E6F0EB]/55' : 'hover:bg-[#FAFBF9]'
                    }`}
                  >
                    <td className="py-3.5 px-5 font-medium text-[#141916]">
                      {shop.name}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#525C56]">
                      {PILOT_STATUS_LABELS[sPilot?.status ?? 'free_pilot']}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#141916]">
                      {sOrders.length}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-[#141916]">
                      {formatTTD(sRev)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#525C56]">
                      {sTaps}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums text-[#525C56]">
                      {formatTTD(sPilot?.monthlyFeeTTD ?? 300)}/mo
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Shop Deep Proof Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Proof Summary & Contract Readiness */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 bg-white border border-[#DFE4DC] rounded-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#525C56]">
                  Selected Client · {selectedShop.address}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#141916]">
                  {selectedShop.name}
                </h2>
              </div>
              <select
                aria-label="Pilot status"
                value={pilot.status}
                onChange={(e) =>
                  onUpdatePilotConfig(selectedShop.id, {
                    status: e.target.value as PilotStatus,
                  })
                }
                className="px-3 py-2 text-xs font-medium bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
              >
                <option value="free_pilot">Free Pilot</option>
                <option value="proof_ready">Ready to Pitch Contract</option>
                <option value="signed_contract">Signed Monthly Plan</option>
                <option value="paused">Paused</option>
              </select>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-[#E5E9E2]">
              <div>
                <p className="text-xs text-[#525C56]">Orders</p>
                <p className="font-mono text-xl font-semibold text-[#141916] tabular-nums">
                  {shopOrders.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#525C56]">Requested</p>
                <p className="font-mono text-xl font-semibold text-[#141916] tabular-nums">
                  {formatTTD(totalRevenue)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#525C56]">Paid</p>
                <p className="font-mono text-xl font-semibold text-[#135D3B] tabular-nums">
                  {formatTTD(paidRevenue)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#525C56]">Site Taps</p>
                <p className="font-mono text-xl font-semibold text-[#141916] tabular-nums">
                  {totalTaps}
                </p>
              </div>
            </div>

            {/* Proof Target Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#141916]">
                  Progress toward proof target ({formatTTD(pilot.revenueGoalTTD)})
                </span>
                <span className="font-mono text-[#525C56] tabular-nums">
                  {goalPct}% · {roiMultiple > 0 ? `${roiMultiple.toFixed(1)}x monthly fee` : '0x yet'}
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#EEF1EC] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#135D3B] transition-transform duration-200 origin-left"
                  style={{ transform: `scaleX(${goalPct / 100})` }}
                />
              </div>
            </div>

            {/* Tap Breakdown (real tracked clicks only) */}
            <div className="grid grid-cols-3 gap-3 text-xs pt-2 border-t border-[#E5E9E2]">
              <div>
                <span className="block text-[#525C56]">Menu / TriniCart taps</span>
                <span className="font-mono text-base font-semibold text-[#141916] tabular-nums">
                  {shopEvents.menu + shopEvents.trinicart}
                </span>
              </div>
              <div>
                <span className="block text-[#525C56]">WhatsApp taps</span>
                <span className="font-mono text-base font-semibold text-[#141916] tabular-nums">
                  {shopEvents.whatsapp}
                </span>
              </div>
              <div>
                <span className="block text-[#525C56]">Google Maps taps</span>
                <span className="font-mono text-base font-semibold text-[#141916] tabular-nums">
                  {shopEvents.maps}
                </span>
              </div>
            </div>

            {/* Send Proof Report */}
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E5E9E2]">
              <a
                href={buildWhatsappUrl(selectedShop.whatsappDigits, reportMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-white bg-[#135D3B] hover:bg-[#0E472D] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Send Proof Report on WhatsApp
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={handleCopyReport}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-[#141916] bg-[#F6F7F4] border border-[#DFE4DC] hover:bg-[#EEF1EC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedReport ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#135D3B]" />
                    Report Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Report
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => exportProofOrdersCsv(selectedShop, shopOrders)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-[#141916] bg-white border border-[#DFE4DC] hover:bg-[#EEF1EC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export Income CSV
              </button>
            </div>
          </div>

          {/* Log Attributed Order Form */}
          <form
            onSubmit={handleLogOrder}
            className="p-6 bg-white border border-[#DFE4DC] rounded-xl space-y-4"
          >
            <div>
              <h3 className="font-display text-lg font-semibold text-[#141916]">
                Log a website-driven order
              </h3>
              <p className="text-xs text-[#525C56]">
                During a free pilot, if a customer calls or walks in because of
                the website, record the TT$ value here so it counts in your proof
                report and Owner Desk.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Customer name"
                value={logName}
                onChange={(e) => setLogName(e.target.value)}
                className="px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
              />
              <input
                type="number"
                min="1"
                step="1"
                required
                placeholder="Amount (TT$)"
                value={logAmount}
                onChange={(e) => setLogAmount(e.target.value)}
                className="px-3 py-2 text-sm font-mono bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
              />
              <select
                aria-label="Payment state"
                value={logPaid ? 'paid' : 'unpaid'}
                onChange={(e) => setLogPaid(e.target.value === 'paid')}
                className="px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
              >
                <option value="paid">Paid</option>
                <option value="unpaid">Pending / Unpaid</option>
              </select>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Optional note (e.g. 'Called after seeing lunch menu')"
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                className="flex-1 px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#135D3B] hover:bg-[#0E472D] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Log Order
              </button>
            </div>
          </form>
        </div>

        {/* Right: Pilot Terms & Ownership Guardrails */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 bg-white border border-[#DFE4DC] rounded-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#141916]">
                  Pilot &amp; Contract Terms
                </h3>
                <p className="text-xs text-[#525C56] mt-0.5 tabular-nums">
                  Keep-or-pause review: {reviewDateLabel} ({daysRemaining} days left)
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#525C56]">
                Review Window Preset
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#EEF1EC] rounded-lg">
                {[
                  { days: 30, label: '30 days' },
                  { days: 90, label: '3 months' },
                  { days: 180, label: '6 months' },
                ].map((preset) => {
                  const active = pilot.trialDays === preset.days;
                  return (
                    <button
                      key={preset.days}
                      type="button"
                      onClick={() =>
                        onUpdatePilotConfig(selectedShop.id, {
                          trialDays: preset.days,
                        })
                      }
                      className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-white text-[#141916] shadow-xs'
                          : 'text-[#525C56] hover:text-[#141916]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="trial-days"
                  className="block text-xs font-medium text-[#525C56] mb-1"
                >
                  Free Pilot Days
                </label>
                <input
                  id="trial-days"
                  type="number"
                  min="7"
                  max="365"
                  value={pilot.trialDays}
                  onChange={(e) =>
                    onUpdatePilotConfig(selectedShop.id, {
                      trialDays: Math.max(1, Number(e.target.value) || 90),
                    })
                  }
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg tabular-nums focus:outline-none focus:border-[#135D3B]"
                />
              </div>
              <div>
                <label
                  htmlFor="monthly-fee"
                  className="block text-xs font-medium text-[#525C56] mb-1"
                >
                  Monthly Fee (TT$)
                </label>
                <input
                  id="monthly-fee"
                  type="number"
                  min="0"
                  step="50"
                  value={pilot.monthlyFeeTTD}
                  onChange={(e) =>
                    onUpdatePilotConfig(selectedShop.id, {
                      monthlyFeeTTD: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg tabular-nums focus:outline-none focus:border-[#135D3B]"
                />
              </div>
              <div>
                <label
                  htmlFor="revenue-goal"
                  className="block text-xs font-medium text-[#525C56] mb-1"
                >
                  Proof Goal (TT$)
                </label>
                <input
                  id="revenue-goal"
                  type="number"
                  min="100"
                  step="100"
                  value={pilot.revenueGoalTTD}
                  onChange={(e) =>
                    onUpdatePilotConfig(selectedShop.id, {
                      revenueGoalTTD: Math.max(100, Number(e.target.value) || 1000),
                    })
                  }
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg tabular-nums focus:outline-none focus:border-[#135D3B]"
                />
              </div>
              <div>
                <label
                  htmlFor="start-date"
                  className="block text-xs font-medium text-[#525C56] mb-1"
                >
                  Pilot Start
                </label>
                <input
                  id="start-date"
                  type="date"
                  value={pilot.startDate}
                  onChange={(e) =>
                    onUpdatePilotConfig(selectedShop.id, {
                      startDate: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="domain-owner"
                className="block text-xs font-medium text-[#525C56] mb-1"
              >
                Platform &amp; Hosting Ownership
              </label>
              <select
                id="domain-owner"
                value={pilot.domainOwner}
                onChange={(e) =>
                  onUpdatePilotConfig(selectedShop.id, {
                    domainOwner: e.target.value as 'you' | 'client',
                  })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
              >
                <option value="you">You retain code, hosting &amp; templates</option>
                <option value="client">Client buys out domain / site later</option>
              </select>
            </div>
          </div>

          <div className="p-6 bg-[#EEF1EC] border border-[#DFE4DC] rounded-xl space-y-3">
            <h3 className="font-display text-base font-semibold text-[#141916]">
              Protect yourself on free pilots
            </h3>
            <ul className="space-y-2.5 text-sm text-[#525C56] leading-relaxed">
              <li>
                <span className="font-medium text-[#141916]">Set a clear end date.</span>{' '}
                Put a 30-day review date on a simple 1-page WhatsApp confirmation so owners know upfront it converts to a monthly plan once proven.
              </li>
              <li>
                <span className="font-medium text-[#141916]">Separate data from code.</span>{' '}
                Keep ownership of the website code, hosting, and TriniCart link—while reassuring owners they always own their menu, photos, and customer list.
              </li>
              <li>
                <span className="font-medium text-[#141916]">Use real proof numbers.</span>{' '}
                Track every click, WhatsApp tap, and attributed order. When the site brings in 3–4× the monthly fee, closing the contract feels easy.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
