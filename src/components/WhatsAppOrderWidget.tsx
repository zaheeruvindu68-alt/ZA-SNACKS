import { useState } from 'react';
import { MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildWhatsAppOrderUrl,
  formatBhd,
  formatFilsLabel,
} from '../lib/validation';

export function WhatsAppOrderWidget() {
  const {
    menuItems,
    contactSettings,
    cart,
    drawerOpen,
    openOrderDrawer,
    closeOrderDrawer,
    addToOrder,
    updateOrderQty,
    removeFromOrder,
    clearOrder,
    totalCartPieces,
    totalCartBhd,
  } = useStore();

  const [area, setArea] = useState('');
  const [notes, setNotes] = useState('');

  const availableItems = menuItems.filter((item) => item.available);

  const orderItemsForUrl =
    cart.length > 0
      ? cart.map((entry) => ({
          name: entry.item.name,
          quantity: entry.quantity,
          priceBhd: entry.item.priceBhd,
          unit: entry.item.unit,
        }))
      : availableItems.length > 0
        ? [
            {
              name: availableItems[0].name,
              quantity: 1,
              priceBhd: availableItems[0].priceBhd,
              unit: availableItems[0].unit,
            },
          ]
        : [];

  const whatsappUrl = buildWhatsAppOrderUrl(
    contactSettings.whatsappNumber,
    orderItemsForUrl,
    notes,
    area
  );

  return (
    <>
      {/* Floating WhatsApp Button on Every Page */}
      <button
        type="button"
        onClick={() => openOrderDrawer()}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#FF6B00] hover:bg-[#E05D00] text-white shadow-lg shadow-black/25 transition-transform duration-150 hover:scale-[1.03] cursor-pointer min-h-[48px]"
        aria-label="Order via WhatsApp"
      >
        <MessageCircle className="w-5 h-5 shrink-0" />
        <span className="text-sm font-semibold whitespace-nowrap">
          WhatsApp Order
        </span>
        {totalCartPieces > 0 && (
          <span className="font-mono text-xs font-bold bg-[#0B0B0D] text-white px-2 py-0.5 rounded-full tabular-nums">
            {totalCartPieces}
          </span>
        )}
      </button>

      {/* Slide-Over WhatsApp Order Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="WhatsApp Order Builder"
        >
          <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
            {/* Drawer Header */}
            <div className="px-6 py-5 bg-[#0B0B0D] text-white flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight">
                  WhatsApp Order
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5 tabular-nums">
                  {contactSettings.whatsappNumber} · Bahrain
                </p>
              </div>
              <button
                type="button"
                onClick={closeOrderDrawer}
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
                aria-label="Close order drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Quick-Add Menu List */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-[#0B0B0D]">
                    Select Snacks
                  </h3>
                  {cart.length > 0 && (
                    <button
                      type="button"
                      onClick={clearOrder}
                      className="text-xs font-medium text-neutral-500 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {availableItems.length === 0 ? (
                  <p className="text-sm text-neutral-500 py-4">
                    No snacks are currently marked as available. Contact us directly on WhatsApp.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {availableItems.map((item) => {
                      const inCart = cart.find((c) => c.item.id === item.id);
                      const qty = inCart ? inCart.quantity : 0;

                      return (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl border border-neutral-200 bg-neutral-50/70 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#0B0B0D] truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-neutral-500 tabular-nums">
                              {formatBhd(item.priceBhd)} ({formatFilsLabel(item.priceBhd)}) · {item.unit}
                            </p>
                          </div>

                          {qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => addToOrder(item, 1)}
                              className="px-3 py-1.5 rounded-lg bg-[#0B0B0D] hover:bg-[#FF6B00] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              + Add
                            </button>
                          ) : (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => updateOrderQty(item.id, qty - 1)}
                                className="w-8 h-8 rounded-lg border border-neutral-300 bg-white flex items-center justify-center text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                                aria-label={`Decrease ${item.name}`}
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateOrderQty(item.id, qty + 1)}
                                className="w-8 h-8 rounded-lg border border-neutral-300 bg-white flex items-center justify-center text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                                aria-label={`Increase ${item.name}`}
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFromOrder(item.id)}
                                className="w-8 h-8 rounded-lg text-neutral-400 hover:text-red-600 flex items-center justify-center cursor-pointer"
                                aria-label={`Remove ${item.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Optional Bahrain Delivery / Pickup Details */}
              <div className="space-y-4 pt-4 border-t border-neutral-200">
                <div>
                  <label
                    htmlFor="wa-area"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Area in Bahrain (optional)
                  </label>
                  <input
                    id="wa-area"
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g., Manama, Riffa, Muharraq, Juffair"
                    maxLength={80}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="wa-notes"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Order Notes (optional)
                  </label>
                  <textarea
                    id="wa-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Extra spicy chili sauce, pickup at 6 PM"
                    maxLength={240}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-6 border-t border-neutral-200 bg-neutral-50 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-neutral-600">
                  {totalCartPieces > 0
                    ? `Order Total (${totalCartPieces} ${totalCartPieces === 1 ? 'piece' : 'pieces'})`
                    : 'Quick inquiry total (1 piece)'}
                </span>
                <span className="font-mono text-lg font-bold text-[#0B0B0D] tabular-nums">
                  {formatBhd(
                    cart.length > 0
                      ? totalCartBhd
                      : availableItems[0]?.priceBhd || 0.3
                  )}
                </span>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Order on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
