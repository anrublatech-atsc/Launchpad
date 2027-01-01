import { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Search,
  X,
} from 'lucide-react';
import type { DemoShop, OrderRecord, OrderStatus } from '../types';
import {
  buildInvoiceWhatsappMessage,
  buildWhatsappUrl,
  formatRelativeTime,
  formatTTD,
  paymentMethodLabel,
  toWhatsappDigits,
} from '../utils';

interface OwnerDeskViewProps {
  orders: OrderRecord[];
  shops: DemoShop[];
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onTogglePaid: (orderId: string, paid: boolean) => void;
  onResetOrders: () => void;
}

const STATUS_META: Record<OrderStatus, { label: string; textClass: string }> = {
  needs_approval: { label: 'Needs Approval', textClass: 'text-[#B45309]' },
  approved: { label: 'Approved', textClass: 'text-[#135D3B]' },
  invoice_due: { label: 'Invoice Due', textClass: 'text-[#B91C1C]' },
  fulfilled: { label: 'Fulfilled', textClass: 'text-[#525C56]' },
};

type FilterTab = 'all' | OrderStatus;

export function OwnerDeskView({
  orders,
  shops,
  onUpdateStatus,
  onTogglePaid,
  onResetOrders,
}: OwnerDeskViewProps) {
  const [statusFilter, setStatusFilter] = useState<FilterTab>('all');
  const [shopFilter, setShopFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);
  const [copiedInvoice, setCopiedInvoice] = useState(false);

  const needsApprovalCount = orders.filter((o) => o.status === 'needs_approval').length;
  const approvedCount = orders.filter((o) => o.status === 'approved').length;
  const invoiceDueCount = orders.filter((o) => !o.paid && o.status === 'invoice_due').length;
  const collectedTotal = orders
    .filter((o) => o.paid)
    .reduce((sum, o) => sum + o.totalTTD, 0);

  const filtered = orders.filter((order) => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false;
    if (shopFilter !== 'all' && order.shopId !== shopFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        order.customerName.toLowerCase().includes(q) ||
        order.id.toLowerCase().includes(q) ||
        order.shopName.toLowerCase().includes(q) ||
        order.invoiceNumber.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCopyInvoice = async (order: OrderRecord) => {
    const msg = buildInvoiceWhatsappMessage(order);
    try {
      await navigator.clipboard.writeText(msg);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    setCopiedInvoice(true);
    window.setTimeout(() => setCopiedInvoice(false), 2000);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-8">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-[#525C56]">
            Owner Approval &amp; Invoice Queue · Human-in-the-Loop
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141916] [text-wrap:balance]">
            Owner Desk
          </h1>
          <p className="text-[15px] leading-relaxed text-[#525C56]">
            Every TriniCart request lands here so the business owner decides
            whether to approve and fulfill it or follow up with a WhatsApp
            invoice.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetOrders}
          className="self-start md:self-auto px-3.5 py-2 text-xs font-medium text-[#525C56] hover:text-[#141916] bg-white border border-[#DFE4DC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Reset Sample Orders
        </button>
      </div>

      {/* 4-column Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-[#DFE4DC] rounded-xl space-y-1">
          <p className="text-xs font-medium text-[#525C56]">Needs Approval</p>
          <p className="font-mono text-2xl font-semibold text-[#141916] tabular-nums">
            {needsApprovalCount}
          </p>
        </div>
        <div className="p-5 bg-white border border-[#DFE4DC] rounded-xl space-y-1">
          <p className="text-xs font-medium text-[#525C56]">Approved Queue</p>
          <p className="font-mono text-2xl font-semibold text-[#141916] tabular-nums">
            {approvedCount}
          </p>
        </div>
        <div className="p-5 bg-white border border-[#DFE4DC] rounded-xl space-y-1">
          <p className="text-xs font-medium text-[#525C56]">Invoice Follow-Up</p>
          <p className="font-mono text-2xl font-semibold text-[#141916] tabular-nums">
            {invoiceDueCount}
          </p>
        </div>
        <div className="p-5 bg-white border border-[#DFE4DC] rounded-xl space-y-1">
          <p className="text-xs font-medium text-[#525C56]">Paid Total</p>
          <p className="font-mono text-2xl font-semibold text-[#135D3B] tabular-nums">
            {formatTTD(collectedTotal)}
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#EEF1EC] border border-[#DFE4DC] rounded-lg overflow-x-auto">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'needs_approval', label: 'Needs Approval' },
              { id: 'approved', label: 'Approved' },
              { id: 'invoice_due', label: 'Invoice Due' },
              { id: 'fulfilled', label: 'Fulfilled' },
            ] as { id: FilterTab; label: string }[]
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#141916] shadow-xs'
                    : 'text-[#525C56] hover:text-[#141916]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#737D77] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order or customer..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 text-xs bg-white border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
            />
          </div>

          <select
            aria-label="Filter by shop"
            value={shopFilter}
            onChange={(e) => setShopFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
          >
            <option value="all">All 5 Wave 1 shops</option>
            {shops.map((shop) => (
              <option key={shop.id} value={shop.id}>
                {shop.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders List / Table */}
      <div className="bg-white border border-[#DFE4DC] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center space-y-2">
            <p className="font-display text-lg font-semibold text-[#141916]">
              No matching requests
            </p>
            <p className="text-sm text-[#525C56]">
              Try another filter or place a test order from any storefront.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setShopFilter('all');
                setQuery('');
              }}
              className="mt-2 px-4 py-2 text-xs font-medium text-[#141916] bg-[#EEF1EC] hover:bg-[#DFE4DC] rounded-lg cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E9E2]">
            {filtered.map((order) => {
              const meta = STATUS_META[order.status];
              return (
                <div
                  key={order.id}
                  className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 hover:bg-[#FAFBF9] transition-colors"
                >
                  {/* Order Info */}
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      <span className="font-mono font-medium text-[#141916] tabular-nums">
                        {order.id}
                      </span>
                      <span aria-hidden="true" className="text-[#9CA6A0]">·</span>
                      <span className="font-medium text-[#141916]">{order.shopName}</span>
                      <span aria-hidden="true" className="text-[#9CA6A0]">·</span>
                      <span className={`font-medium ${meta.textClass}`}>{meta.label}</span>
                      <span aria-hidden="true" className="text-[#9CA6A0]">·</span>
                      <span className="text-[#525C56]">
                        {order.paid ? 'Paid' : 'Unpaid'}
                      </span>
                      <span aria-hidden="true" className="text-[#9CA6A0]">·</span>
                      <span className="text-[#525C56] tabular-nums">
                        {formatRelativeTime(order.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="font-display text-lg font-semibold text-[#141916]">
                        {order.customerName}
                      </h3>
                      <span className="font-mono text-xs text-[#525C56] tabular-nums">
                        {order.customerPhone}
                      </span>
                      <span className="text-xs text-[#525C56] capitalize">
                        {order.fulfillmentType}
                        {order.preferredSlot ? ` (${order.preferredSlot})` : ''}
                        {order.deliveryAddress ? ` — ${order.deliveryAddress}` : ''}
                      </span>
                    </div>

                    <p className="text-sm text-[#525C56]">
                      {order.items
                        .map((i) => `${i.quantity}x ${i.name}`)
                        .join(' · ')}
                    </p>

                    {order.notes && (
                      <p className="text-xs text-[#525C56] italic">
                        Note: {order.notes}
                      </p>
                    )}
                  </div>

                  {/* Total & Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-end xl:items-center justify-between gap-4 shrink-0">
                    <div className="sm:text-right">
                      <p className="font-mono text-lg font-semibold text-[#141916] tabular-nums">
                        {formatTTD(order.totalTTD)}
                      </p>
                      <p className="text-[11px] font-mono text-[#525C56]">
                        {order.invoiceNumber}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {order.status === 'needs_approval' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(order.id, 'approved')}
                          className="px-3.5 py-2 text-xs font-medium text-white bg-[#135D3B] hover:bg-[#0E472D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {order.status === 'approved' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(order.id, 'fulfilled')}
                          className="px-3.5 py-2 text-xs font-medium text-white bg-[#135D3B] hover:bg-[#0E472D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Mark Fulfilled
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (!order.paid && order.status === 'needs_approval') {
                            onUpdateStatus(order.id, 'invoice_due');
                          }
                          setInvoiceOrder(order);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#141916] bg-white border border-[#DFE4DC] hover:bg-[#EEF1EC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        {order.paid ? 'View Receipt' : 'Follow Up Invoice'}
                      </button>
                      {!order.paid && (
                        <button
                          type="button"
                          onClick={() => onTogglePaid(order.id, true)}
                          className="px-3 py-2 text-xs font-medium text-[#135D3B] bg-[#E6F0EB] hover:bg-[#D5E6DD] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Back-office roadmap note */}
      <div className="p-5 bg-[#EEF1EC] border border-[#DFE4DC] rounded-xl text-sm text-[#525C56] leading-relaxed">
        <span className="font-semibold text-[#141916]">Later upgrade path:</span>{' '}
        Small food shops and salons can run cleanly on this simple approval queue
        plus WhatsApp right away. Once you have 3–5 paying clients and move into
        Wave 3 hardware or auto parts, connect{' '}
        <span className="font-medium text-[#141916]">Odoo Community</span> behind
        the scenes for full inventory, GST/tax invoicing, and accounting.
      </div>

      {/* Invoice & WhatsApp Follow-Up Modal */}
      {invoiceOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Invoice preview"
        >
          <div className="w-full max-w-lg bg-white border border-[#DFE4DC] rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#DFE4DC] flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#141916]">
                  {invoiceOrder.invoiceNumber}
                </h2>
                <p className="text-xs text-[#525C56]">
                  {invoiceOrder.shopName} · {invoiceOrder.customerName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                aria-label="Close invoice modal"
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[#525C56] hover:bg-[#EEF1EC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="divide-y divide-[#E5E9E2] border-y border-[#E5E9E2]">
                {invoiceOrder.items.map((item, idx) => (
                  <div
                    key={`${item.name}-${idx}`}
                    className="py-2.5 flex justify-between text-sm"
                  >
                    <span className="text-[#141916]">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-mono text-[#141916] tabular-nums">
                      {formatTTD(item.priceTTD * item.quantity)}
                    </span>
                  </div>
                ))}
                {invoiceOrder.deliveryFeeTTD > 0 && (
                  <div className="py-2.5 flex justify-between text-sm text-[#525C56]">
                    <span>Local delivery</span>
                    <span className="font-mono tabular-nums">
                      {formatTTD(invoiceOrder.deliveryFeeTTD)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="text-xs text-[#525C56]">
                  <p>{paymentMethodLabel(invoiceOrder.paymentMethod)}</p>
                  <p>
                    Status:{' '}
                    <span className="font-medium text-[#141916]">
                      {invoiceOrder.paid ? 'Paid' : 'Balance Due'}
                    </span>
                  </p>
                </div>
                <p className="font-mono text-2xl font-semibold text-[#141916] tabular-nums">
                  {formatTTD(invoiceOrder.totalTTD)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <a
                  href={buildWhatsappUrl(
                    toWhatsappDigits(invoiceOrder.customerPhone),
                    buildInvoiceWhatsappMessage(invoiceOrder)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-white bg-[#135D3B] hover:bg-[#0E472D] rounded-lg transition-colors"
                >
                  Send Invoice on WhatsApp
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyInvoice(invoiceOrder)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-[#141916] bg-[#F6F7F4] border border-[#DFE4DC] hover:bg-[#EEF1EC] rounded-lg transition-colors cursor-pointer"
                >
                  {copiedInvoice ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#135D3B]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Message
                    </>
                  )}
                </button>
                {!invoiceOrder.paid && (
                  <button
                    type="button"
                    onClick={() => {
                      onTogglePaid(invoiceOrder.id, true);
                      setInvoiceOrder({ ...invoiceOrder, paid: true, status: 'fulfilled' });
                    }}
                    className="px-4 py-2.5 text-xs font-medium text-[#135D3B] bg-[#E6F0EB] hover:bg-[#D5E6DD] rounded-lg transition-colors cursor-pointer"
                  >
                    Mark Paid
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
