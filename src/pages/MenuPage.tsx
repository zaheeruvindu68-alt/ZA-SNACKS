import { useMemo, useState } from 'react';
import { Search, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MenuCard } from '../components/MenuCard';

export function MenuPage() {
  const { menuItems, loadingMenu, openOrderDrawer } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(menuItems.map((item) => item.category))).filter(Boolean);
    return ['All', ...unique];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  return (
    <div className="bg-white min-h-[75vh]">
      {/* Dark Menu Header */}
      <section className="bg-[#0B0B0D] text-white py-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold text-[#FF6B00] tracking-wide">
              ZA SNACKS · Kingdom of Bahrain
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-balance">
              Our Food Menu
            </h1>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              Every item is priced clearly in Bahraini Dinar (BHD) per piece. Pick your quantities and send your order directly on WhatsApp.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openOrderDrawer()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open WhatsApp Order</span>
          </button>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="border-b border-neutral-200 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {categories.length > 2 ? (
            <div className="flex items-center gap-1 p-1 bg-neutral-200/70 rounded-lg self-start overflow-x-auto max-w-full">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-white text-[#0B0B0D] shadow-xs'
                      : 'text-neutral-600 hover:text-[#0B0B0D]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm font-medium text-neutral-700">
              Showing {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} · Priced per 1 piece
            </p>
          )}

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search snacks..."
              aria-label="Search menu items"
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-neutral-300 bg-white text-sm focus:border-[#FF6B00] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Menu Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loadingMenu && menuItems.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 rounded-2xl bg-neutral-100 animate-pulse border border-neutral-200"
              />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-12 text-center">
            <h2 className="text-lg font-bold text-[#0B0B0D]">No matching menu items</h2>
            <p className="text-sm text-neutral-600 mt-1.5">
              Try clearing your search filter or check back soon for fresh additions.
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-[#0B0B0D] text-white text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredItems.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
