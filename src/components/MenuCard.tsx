import { useState } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatBhd, formatFilsLabel } from '../lib/validation';
import { MenuItem } from '../types';
import { FoodImage } from './FoodImage';

interface MenuCardProps {
  item: MenuItem;
}

export function MenuCard({ item }: MenuCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const { addToOrder, openOrderDrawer } = useStore();

  const handleAddToBag = () => {
    addToOrder(item, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1200);
  };

  const handleOrderNow = () => {
    openOrderDrawer(item, quantity);
  };

  return (
    <article className="group bg-white border border-neutral-200 rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      {/* 4:3 Food Photography */}
      <div className="relative aspect-[4/3] w-full bg-[#151519] overflow-hidden">
        <FoodImage
          src={item.imageUrl}
          alt={item.name}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {!item.available && (
          <div className="absolute inset-0 bg-black/65 flex items-center justify-center">
            <span className="text-sm font-semibold text-white bg-black/80 px-4 py-1.5 rounded-lg border border-white/15">
              Currently Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-500 mb-2">
            <span>{item.category}</span>
            <span aria-hidden="true">·</span>
            <span>{item.unit}</span>
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-xl font-bold text-[#0B0B0D] tracking-tight">
              {item.name}
            </h3>
            <div className="text-right shrink-0">
              <div className="font-mono text-base font-semibold text-[#FF6B00] tabular-nums">
                {formatBhd(item.priceBhd)}
              </div>
              <div className="text-xs text-neutral-500 tabular-nums">
                {formatFilsLabel(item.priceBhd)} / {item.unit}
              </div>
            </div>
          </div>

          {item.description && (
            <p className="mt-2.5 text-sm text-neutral-600 leading-relaxed">
              {item.description}
            </p>
          )}
        </div>

        {/* Quantity & WhatsApp Ordering Controls */}
        <div className="pt-4 border-t border-neutral-100 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-neutral-600">
              Quantity ({item.unit})
            </span>
            <div className="inline-flex items-center border border-neutral-200 rounded-lg bg-neutral-50">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={!item.available || quantity <= 1}
                className="w-9 h-9 flex items-center justify-center text-neutral-700 hover:bg-neutral-200/60 disabled:opacity-40 rounded-l-lg transition-colors cursor-pointer"
                aria-label={`Decrease quantity for ${item.name}`}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center font-mono text-sm font-semibold text-[#0B0B0D] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(200, q + 1))}
                disabled={!item.available}
                className="w-9 h-9 flex items-center justify-center text-neutral-700 hover:bg-neutral-200/60 disabled:opacity-40 rounded-r-lg transition-colors cursor-pointer"
                aria-label={`Increase quantity for ${item.name}`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleAddToBag}
              disabled={!item.available}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-[#0B0B0D] text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer min-h-[42px]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{addedFeedback ? 'Added' : 'Add to Order'}</span>
            </button>
            <button
              type="button"
              onClick={handleOrderNow}
              disabled={!item.available}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#FF6B00] hover:bg-[#E05D00] text-white text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer min-h-[42px]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
