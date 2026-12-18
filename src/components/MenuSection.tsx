import { useState } from 'react';
import { Plus, Search, ShoppingBag } from 'lucide-react';
import type { MenuCategory, MenuItem } from '../types/cafe.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface MenuSectionProps {
  items: MenuItem[];
  currencySymbol: string;
  onOrderItem: (item: MenuItem) => void;
  showSearch?: boolean;
  onOpenBag?: () => void;
  bagCount?: number;
  onViewFullMenu?: () => void;
}

const CATEGORIES: Array<'All' | MenuCategory> = [
  'All',
  'Coffee',
  'Beverages',
  'Fast Food',
  'Desserts',
];

export function MenuSection({
  items,
  currencySymbol,
  onOrderItem,
  showSearch = false,
  onOpenBag,
  bagCount = 0,
  onViewFullMenu,
}: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [query, setQuery] = useState('');

  const filteredItems = items.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesQuery =
      !query.trim() ||
      item.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      item.description.toLowerCase().includes(query.trim().toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <section id="menu" className="py-16 lg:py-24 bg-white border-y border-[#D8BFA3]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-sm font-medium text-[#5C3A21] mb-2">
              Handcrafted Daily · Coffee, Kitchen &amp; Patisserie
            </p>
            <h2
              className="font-heading font-bold text-[#30251F] tracking-tight"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
            >
              Explore Our Delicious Menu
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onViewFullMenu && (
              <button
                type="button"
                onClick={onViewFullMenu}
                className="px-4 py-2.5 rounded-lg bg-white border border-[#D8BFA3] text-[#5C3A21] text-sm font-medium hover:border-[#5C3A21] transition-colors cursor-pointer"
              >
                Open Full Menu Page
              </button>
            )}
            {onOpenBag && (
              <button
                type="button"
                onClick={onOpenBag}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FFF8EF] border border-[#D8BFA3] text-[#5C3A21] text-sm font-medium hover:border-[#5C3A21] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Order Bag</span>
                <span className="tabular-nums font-semibold text-[#30251F]">({bagCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Controls + Optional Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
          <div
            role="tablist"
            aria-label="Menu Categories"
            className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-[#FFF8EF] border border-[#D8BFA3]/60"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-[#5C3A21] text-white shadow-sm'
                      : 'text-[#30251F]/80 hover:text-[#5C3A21] hover:bg-[#D8BFA3]/25'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {showSearch && (
            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#5C3A21]/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search coffee, pizza, waffles..."
                aria-label="Search menu items"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FFF8EF] border border-[#D8BFA3] text-sm text-[#30251F] placeholder:text-[#30251F]/50 focus:outline-none focus:border-[#5C3A21]"
              />
            </div>
          )}
        </div>

        {/* Product Grid */}
        {filteredItems.length === 0 ? (
          <div className="py-14 text-center rounded-2xl bg-[#FFF8EF] border border-[#D8BFA3]/60">
            <p className="font-heading text-lg font-semibold text-[#5C3A21]">
              No menu items matched your search.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setQuery('');
              }}
              className="mt-4 px-5 py-2 rounded-lg bg-[#5C3A21] text-white text-sm font-medium cursor-pointer"
            >
              Show All Menu Items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col rounded-2xl bg-[#FFF8EF] border border-[#D8BFA3]/60 overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#D8BFA3]/25">
                  <ResilientImage
                    src={item.image}
                    alt={`${item.name} served fresh at Kahani Cafe`}
                    objectPosition={item.imagePosition || '50% 50%'}
                    imageScale={item.imageScale || 1}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    fallbackLabel={item.name}
                  />
                </div>

                <div className="flex flex-col flex-1 p-7">
                  {/* Zero-pill quiet text metadata */}
                  <div className="flex items-center gap-2 text-xs text-[#5C3A21]/80 mb-2">
                    <span>{item.category}</span>
                    {item.tag && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{item.tag}</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-heading text-xl font-bold text-[#30251F]">
                      {item.name}
                    </h3>
                    <span className="font-heading text-lg font-bold text-[#5C3A21] tabular-nums shrink-0">
                      {currencySymbol}
                      {Number.isInteger(item.price) ? item.price : item.price.toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-3 text-sm sm:text-base text-[#30251F]/80 leading-relaxed flex-1">
                    {item.description}
                  </p>

                  <div className="mt-6 pt-4 border-t border-[#D8BFA3]/50">
                    <button
                      type="button"
                      onClick={() => onOrderItem(item)}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#5C3A21] text-white text-sm font-medium hover:bg-[#D9A441] hover:text-[#30251F] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A441]"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Order Now</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {showSearch && (
          <div className="mt-16 pt-12 border-t border-[#D8BFA3]/50">
            <div className="max-w-2xl mb-8">
              <p className="text-sm font-medium text-[#8C4A27] mb-1.5">Barista &amp; Chef Recommendations</p>
              <h3 className="font-heading text-2xl font-bold text-[#221F1D]">
                Popular Kahani Cafe Pairings
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-7 rounded-2xl bg-[#221F1D] text-white border border-[#221F1D]">
                <p className="text-xs font-medium text-[#D9A441]">Morning Ritual</p>
                <h4 className="font-heading text-lg font-bold text-white mt-1">
                  Rosetta Cappuccino + Butter Pastries
                </h4>
                <p className="mt-2 text-sm text-[#FFF8EF]/80 leading-relaxed">
                  Balanced double espresso folded into micro-foam alongside flaky French-butter croissants pulled warm from the oven.
                </p>
              </div>
              <div className="p-7 rounded-2xl bg-[#221F1D] text-white border border-[#221F1D]">
                <p className="text-xs font-medium text-[#D9A441]">Afternoon Table</p>
                <h4 className="font-heading text-lg font-bold text-white mt-1">
                  Wood-Fired Pizza + Iced Cold Coffee
                </h4>
                <p className="mt-2 text-sm text-[#FFF8EF]/80 leading-relaxed">
                  48-hour fermented sourdough Margherita crust paired with chilled slow-steeped espresso shaken with Madagascar vanilla.
                </p>
              </div>
              <div className="p-7 rounded-2xl bg-[#221F1D] text-white border border-[#221F1D]">
                <p className="text-xs font-medium text-[#D9A441]">Evening Sweet Finish</p>
                <h4 className="font-heading text-lg font-bold text-white mt-1">
                  Belgian Brownie + Single Espresso
                </h4>
                <p className="mt-2 text-sm text-[#FFF8EF]/80 leading-relaxed">
                  Warm dark chocolate fudge brownie topped with sea salt, lifted by the crisp hazelnut crema of a fresh ristretto.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
