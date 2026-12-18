import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CafeOrder, MenuItem } from '../types/cafe.ts';

export interface BagLineItem {
  item: MenuItem;
  quantity: number;
}

interface OrderDrawerProps {
  open: boolean;
  onClose: () => void;
  bag: BagLineItem[];
  currencySymbol: string;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearBag: () => void;
  onOrderCreated: (order: CafeOrder) => void;
}

export function OrderDrawer({
  open,
  onClose,
  bag,
  currencySymbol,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onOrderCreated,
}: OrderDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [orderType, setOrderType] = useState<'Dine-In Pre-Order' | 'Takeaway Pickup'>('Takeaway Pickup');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<CafeOrder | null>(null);

  if (!open) return null;

  const subtotal = bag.reduce((sum, line) => sum + line.item.price * line.quantity, 0);

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || !customerPhone.trim()) {
      setError('Please enter your name and phone number to submit your order.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          orderType,
          notes: notes.trim(),
          items: bag.map((line) => ({ id: line.item.id, quantity: line.quantity })),
        }),
      });
      const data = (await response.json()) as { order?: CafeOrder; error?: string };
      if (!response.ok || !data.order) {
        setError(data.error || 'Could not submit order.');
        return;
      }

      setPlacedOrder(data.order);
      onOrderCreated(data.order);
      onClearBag();
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setNotes('');
    } catch {
      setError('Unable to submit order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kahani Cafe Order Bag"
      className="fixed inset-0 z-50 flex justify-end bg-[#30251F]/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-md bg-[#FFF8EF] h-full shadow-2xl border-l border-[#D8BFA3] flex flex-col">
        <div className="px-6 py-5 bg-white border-b border-[#D8BFA3]/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#5C3A21]" />
            <h2 className="font-heading text-lg font-bold text-[#30251F]">Your Cafe Order</h2>
          </div>
          <button
            type="button"
            aria-label="Close order drawer"
            onClick={() => {
              setPlacedOrder(null);
              onClose();
            }}
            className="w-9 h-9 rounded-lg hover:bg-[#D8BFA3]/30 flex items-center justify-center text-[#30251F] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {placedOrder ? (
            <div className="p-5 rounded-2xl bg-white border border-[#D9A441] space-y-3">
              <div className="flex items-center gap-2.5 text-[#5C3A21]">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <h3 className="font-heading text-base font-bold">
                  Order {placedOrder.id} Received
                </h3>
              </div>
              <p className="text-sm text-[#30251F]/80">
                Thank you, {placedOrder.customerName}. Your {placedOrder.orderType.toLowerCase()} total is{' '}
                <span className="font-semibold tabular-nums text-[#5C3A21]">
                  {currencySymbol}
                  {Number.isInteger(placedOrder.total) ? placedOrder.total : placedOrder.total.toFixed(2)}
                </span>{' '}
                (pay at counter upon arrival).
              </p>
              <button
                type="button"
                onClick={() => {
                  setPlacedOrder(null);
                  onClose();
                }}
                className="w-full py-2.5 rounded-lg bg-[#5C3A21] text-white text-sm font-medium cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : bag.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-10 h-10 text-[#5C3A21]/40 mx-auto mb-3" />
              <p className="font-heading text-base font-semibold text-[#30251F]">
                Your order bag is empty
              </p>
              <p className="mt-1 text-sm text-[#30251F]/70">
                Select &ldquo;Order Now&rdquo; on any coffee, beverage, dish, or dessert to add it here.
              </p>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {bag.map(({ item, quantity }) => (
                  <li
                    key={item.id}
                    className="p-4 rounded-xl bg-white border border-[#D8BFA3]/60 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-heading text-sm font-bold text-[#30251F] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#5C3A21] tabular-nums mt-0.5">
                        {currencySymbol}
                        {Number.isInteger(item.price) ? item.price : item.price.toFixed(2)} each
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => onUpdateQty(item.id, -1)}
                        className="w-8 h-8 rounded-lg border border-[#D8BFA3] flex items-center justify-center text-[#30251F] hover:bg-[#FFF8EF] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => onUpdateQty(item.id, 1)}
                        className="w-8 h-8 rounded-lg border border-[#D8BFA3] flex items-center justify-center text-[#30251F] hover:bg-[#FFF8EF] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => onRemoveItem(item.id)}
                        className="w-8 h-8 rounded-lg text-[#30251F]/60 hover:text-red-700 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="p-4 rounded-xl bg-white border border-[#D8BFA3]/60 flex items-center justify-between">
                <span className="text-sm font-medium text-[#30251F]">Estimated Subtotal</span>
                <span className="font-heading text-lg font-bold text-[#5C3A21] tabular-nums">
                  {currencySymbol}
                  {Number.isInteger(subtotal) ? subtotal : subtotal.toFixed(2)}
                </span>
              </div>

              <form onSubmit={handleCheckout} className="space-y-3 pt-2 border-t border-[#D8BFA3]/60">
                <h3 className="font-heading text-sm font-bold text-[#30251F]">
                  Guest Details (Pay at Counter)
                </h3>
                {error && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                    {error}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2">
                  {(['Takeaway Pickup', 'Dine-In Pre-Order'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setOrderType(type)}
                      className={`py-2 px-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        orderType === type
                          ? 'bg-[#5C3A21] text-white border-[#5C3A21]'
                          : 'bg-white text-[#30251F] border-[#D8BFA3]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#D8BFA3] text-sm"
                />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone / WhatsApp Number *"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#D8BFA3] text-sm"
                />
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Email (Optional)"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#D8BFA3] text-sm"
                />
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Milk preference, spice notes, pickup time..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#D8BFA3] text-sm"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg bg-[#5C3A21] text-white font-semibold text-sm hover:bg-[#D9A441] hover:text-[#30251F] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Sending Order...' : 'Place Cafe Order'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
