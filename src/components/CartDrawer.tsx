import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CartItem,
  DemoShop,
  FulfillmentType,
  OrderRecord,
  PaymentMethod,
} from '../types';
import {
  buildOrderWhatsappMessage,
  buildWhatsappUrl,
  formatTTD,
  paymentMethodLabel,
} from '../utils';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  shops: DemoShop[];
  cartItems: CartItem[];
  onUpdateQty: (itemId: string, delta: number) => void;
  onClearCart: () => void;
  onPlaceOrder: (order: OrderRecord) => void;
  onOpenDesk: () => void;
}

export function CartDrawer({
  open,
  onClose,
  shops,
  cartItems,
  onUpdateQty,
  onClearCart,
  onPlaceOrder,
  onOpenDesk,
}: CartDrawerProps) {
  const activeShop =
    cartItems.length > 0
      ? shops.find((s) => s.id === cartItems[0].shopId) ?? shops[0]
      : null;

  const isSalon = activeShop?.kind === 'salon';

  const [fulfillment, setFulfillment] = useState<FulfillmentType>('pickup');
  const [preferredSlot, setPreferredSlot] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!activeShop) return;
    if (activeShop.kind === 'salon') {
      setFulfillment('appointment');
      setPreferredSlot(activeShop.sampleBookingSlots?.[0] ?? '');
    } else if (fulfillment === 'appointment') {
      setFulfillment('pickup');
    }
  }, [activeShop?.id, activeShop?.kind]);

  if (!open) return null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.priceTTD * item.quantity,
    0
  );

  const deliveryFee =
    activeShop &&
    fulfillment === 'delivery' &&
    activeShop.deliveryAvailable &&
    subtotal < activeShop.freeDeliveryOverTTD
      ? activeShop.deliveryFeeTTD
      : 0;

  const total = subtotal + deliveryFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShop || cartItems.length === 0) return;

    const trimmedName = customerName.trim();
    const trimmedPhone = customerPhone.trim();
    if (!trimmedName || !trimmedPhone) {
      setFormError('Please enter your name and WhatsApp phone number.');
      return;
    }
    if (fulfillment === 'delivery' && !deliveryAddress.trim()) {
      setFormError('Please enter a delivery area or street in Point Fortin.');
      return;
    }

    setFormError(null);
    const num = Math.floor(1042 + Math.random() * 8900);
    const newOrder: OrderRecord = {
      id: `TC-${num}`,
      invoiceNumber: `INV-2026-${num}`,
      shopId: activeShop.id,
      shopName: activeShop.name,
      shopPhone: activeShop.phone,
      shopWhatsappDigits: activeShop.whatsappDigits,
      customerName: trimmedName,
      customerPhone: trimmedPhone,
      fulfillmentType: fulfillment,
      deliveryAddress:
        fulfillment === 'delivery' ? deliveryAddress.trim() : undefined,
      preferredSlot: fulfillment === 'appointment' ? preferredSlot : undefined,
      paymentMethod,
      notes: notes.trim() || undefined,
      items: cartItems.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        priceTTD: i.priceTTD,
      })),
      subtotalTTD: subtotal,
      deliveryFeeTTD: deliveryFee,
      totalTTD: total,
      status: 'needs_approval',
      paid: false,
      createdAt: new Date().toISOString(),
      source: 'demo_checkout',
    };

    onPlaceOrder(newOrder);
    onClearCart();
    setConfirmedOrder(newOrder);
    setNotes('');
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setFormError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="TriniCart checkout"
    >
      <button
        type="button"
        aria-label="Close drawer backdrop"
        className="flex-1 cursor-default"
        onClick={handleClose}
      />

      <aside className="relative w-full max-w-md bg-white h-full flex flex-col border-l border-[#DFE4DC] shadow-xl animate-slide-in-right">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#DFE4DC] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#141916]">
              TriniCart Checkout
            </h2>
            {activeShop && !confirmedOrder && (
              <p className="text-xs text-[#525C56]">{activeShop.name}</p>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart"
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#525C56] hover:bg-[#EEF1EC] hover:text-[#141916] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {confirmedOrder ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <CheckCircle2 className="w-10 h-10 text-[#135D3B]" strokeWidth={1.6} />
                <h3 className="font-display text-2xl font-semibold text-[#141916]">
                  Request sent to Owner Desk
                </h3>
                <p className="text-sm text-[#525C56] leading-relaxed">
                  Order <span className="font-mono font-medium text-[#141916]">{confirmedOrder.id}</span> is now waiting for {confirmedOrder.shopName} to approve, fulfill, or send invoice{' '}
                  <span className="font-mono">{confirmedOrder.invoiceNumber}</span>.
                </p>
              </div>

              <div className="p-4 bg-[#F6F7F4] border border-[#DFE4DC] rounded-xl space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#525C56]">Customer</span>
                  <span className="font-medium text-[#141916]">{confirmedOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525C56]">Fulfillment</span>
                  <span className="font-medium text-[#141916] capitalize">
                    {confirmedOrder.fulfillmentType}
                    {confirmedOrder.preferredSlot ? ` · ${confirmedOrder.preferredSlot}` : ''}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525C56]">Payment</span>
                  <span className="font-medium text-[#141916]">
                    {paymentMethodLabel(confirmedOrder.paymentMethod)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#DFE4DC] flex justify-between font-mono font-semibold text-[#141916] tabular-nums">
                  <span>Total</span>
                  <span>{formatTTD(confirmedOrder.totalTTD)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onOpenDesk();
                  }}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#135D3B] hover:bg-[#0E472D] rounded-lg transition-colors cursor-pointer"
                >
                  Open in Owner Desk
                </button>
                <a
                  href={buildWhatsappUrl(
                    confirmedOrder.shopWhatsappDigits,
                    buildOrderWhatsappMessage(confirmedOrder)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 text-sm font-medium text-[#135D3B] bg-[#E6F0EB] hover:bg-[#D5E6DD] rounded-lg transition-colors inline-flex items-center justify-center gap-2"
                >
                  Send Copy via WhatsApp
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <ShoppingBag className="w-10 h-10 text-[#9CA6A0]" strokeWidth={1.5} />
              <h3 className="font-display text-lg font-semibold text-[#141916]">
                Your TriniCart is empty
              </h3>
              <p className="text-sm text-[#525C56] max-w-[260px]">
                Add items from Paddy’s Roti Shop, Souse Master, Amorette Cafe, or book a service to test checkout.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-2 px-4 py-2 text-sm font-medium text-[#141916] bg-[#EEF1EC] hover:bg-[#DFE4DC] rounded-lg transition-colors cursor-pointer"
              >
                Browse Storefronts
              </button>
            </div>
          ) : (
            <form id="trinicart-checkout-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Item list */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#525C56]">
                    Items ({cartItems.reduce((s, i) => s + i.quantity, 0)})
                  </span>
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="inline-flex items-center gap-1 text-xs text-[#525C56] hover:text-[#B91C1C] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                </div>

                <div className="divide-y divide-[#E5E9E2] border-y border-[#E5E9E2]">
                  {cartItems.map((item) => (
                    <div
                      key={item.itemId}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#141916] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs font-mono text-[#525C56] tabular-nums">
                          {formatTTD(item.priceTTD)} each
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="inline-flex items-center border border-[#DFE4DC] rounded-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.itemId, -1)}
                            aria-label={`Decrease ${item.name}`}
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#EEF1EC] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center font-mono text-xs tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.itemId, 1)}
                            aria-label={`Increase ${item.name}`}
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#EEF1EC] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="w-14 text-right font-mono text-sm font-medium text-[#141916] tabular-nums">
                          {formatTTD(item.priceTTD * item.quantity)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fulfillment Toggle */}
              {isSalon ? (
                <div className="space-y-2">
                  <label
                    htmlFor="booking-slot"
                    className="block text-xs font-medium text-[#525C56]"
                  >
                    Preferred Appointment Slot
                  </label>
                  <select
                    id="booking-slot"
                    value={preferredSlot}
                    onChange={(e) => setPreferredSlot(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
                  >
                    {(activeShop?.sampleBookingSlots ?? ['Next available']).map(
                      (slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      )
                    )}
                  </select>
                </div>
              ) : (
                <div className="space-y-2">
                  <span className="block text-xs font-medium text-[#525C56]">
                    How would you like to get it?
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#EEF1EC] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setFulfillment('pickup')}
                      className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        fulfillment === 'pickup'
                          ? 'bg-white text-[#141916] shadow-xs'
                          : 'text-[#525C56]'
                      }`}
                    >
                      Pickup (Free)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFulfillment('delivery')}
                      className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        fulfillment === 'delivery'
                          ? 'bg-white text-[#141916] shadow-xs'
                          : 'text-[#525C56]'
                      }`}
                    >
                      Local Delivery
                    </button>
                  </div>
                  {fulfillment === 'delivery' && activeShop && (
                    <p className="text-xs text-[#525C56]">
                      {subtotal >= activeShop.freeDeliveryOverTTD
                        ? 'Free local delivery unlocked for this order.'
                        : `Flat Point Fortin fee ${formatTTD(activeShop.deliveryFeeTTD)} · Free over ${formatTTD(activeShop.freeDeliveryOverTTD)}.`}
                    </p>
                  )}
                </div>
              )}

              {/* Customer Details */}
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="cust-name"
                    className="block text-xs font-medium text-[#525C56] mb-1"
                  >
                    Customer Name
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    required
                    placeholder="e.g. Devon Baptiste"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cust-phone"
                    className="block text-xs font-medium text-[#525C56] mb-1"
                  >
                    WhatsApp Number
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    required
                    placeholder="(868) 000-0000"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
                  />
                </div>
                {fulfillment === 'delivery' && (
                  <div>
                    <label
                      htmlFor="cust-address"
                      className="block text-xs font-medium text-[#525C56] mb-1"
                    >
                      Delivery Area / Street
                    </label>
                    <input
                      id="cust-address"
                      type="text"
                      placeholder="e.g. Mahaica, near Main Rd"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
                    />
                  </div>
                )}
                <div>
                  <label
                    htmlFor="pay-method"
                    className="block text-xs font-medium text-[#525C56] mb-1"
                  >
                    Payment Method
                  </label>
                  <select
                    id="pay-method"
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as PaymentMethod)
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
                  >
                    <option value="cash">Cash on Pickup / Delivery</option>
                    <option value="linx_pickup">LINX at Counter</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="wipay_link">Card Link (WiPay)</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="cust-notes"
                    className="block text-xs font-medium text-[#525C56] mb-1"
                  >
                    Order Note (Optional)
                  </label>
                  <textarea
                    id="cust-notes"
                    rows={2}
                    placeholder={
                      isSalon
                        ? 'Any style reference or preference'
                        : 'e.g. Slight pepper, pickup at 12:30 PM'
                    }
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DFE4DC] rounded-lg focus:outline-none focus:border-[#135D3B]"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#B91C1C]">{formError}</p>
              )}
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {!confirmedOrder && cartItems.length > 0 && (
          <div className="px-6 py-4 border-t border-[#DFE4DC] bg-[#FAFBF9] space-y-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-[#525C56]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatTTD(subtotal)}</span>
              </div>
              {fulfillment === 'delivery' && (
                <div className="flex justify-between text-[#525C56]">
                  <span>Local delivery</span>
                  <span className="font-mono tabular-nums">
                    {deliveryFee === 0 ? 'Free' : formatTTD(deliveryFee)}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-[#141916] pt-1 border-t border-[#DFE4DC]">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatTTD(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="trinicart-checkout-form"
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#135D3B] hover:bg-[#0E472D] rounded-lg transition-colors cursor-pointer"
            >
              {isSalon ? 'Send Booking Request' : 'Place Order Request'}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
