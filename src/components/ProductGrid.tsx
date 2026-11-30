import { Search, SlidersHorizontal, X } from 'lucide-react';
import { LastShape, ShoeCategory, ShoeProduct, SortOption } from '../types/shop';
import { ImageWithFallback } from './ImageWithFallback';

interface ProductGridProps {
  products: readonly ShoeProduct[];
  selectedCategory: ShoeCategory;
  onSelectCategory: (cat: ShoeCategory) => void;
  selectedLast: LastShape | 'ALL';
  onSelectLast: (last: LastShape | 'ALL') => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onSelectProduct: (product: ShoeProduct) => void;
  onOpenSizingGuide: () => void;
  onResetFilters: () => void;
}

const CATEGORY_TABS: readonly ShoeCategory[] = [
  ShoeCategory.ALL,
  ShoeCategory.OXFORD,
  ShoeCategory.MONK_STRAP,
  ShoeCategory.LOAFER,
  ShoeCategory.DERBY,
  ShoeCategory.BOOT,
];

export function ProductGrid({
  products,
  selectedCategory,
  onSelectCategory,
  selectedLast,
  onSelectLast,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  onSelectProduct,
  onOpenSizingGuide,
  onResetFilters,
}: ProductGridProps) {
  const isUnfiltered =
    selectedCategory === ShoeCategory.ALL &&
    selectedLast === 'ALL' &&
    searchQuery.trim() === '';

  return (
    <section id="collection" className="border-b border-[#E2DDD5] bg-[#F7F5F2]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-14 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#6B2420] font-medium mb-2">
              Benchmade Collection
            </p>
            <h2
              className="font-display text-3xl md:text-4xl font-semibold text-[#1A1918] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Five foundational formal silhouettes
            </h2>
          </div>

          <p className="text-sm text-[#4A4640] font-mono-tabular">
            Showing {products.length} {products.length === 1 ? 'model' : 'models'}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 mb-10 border-b border-[#E2DDD5]">
          <div
            role="tablist"
            aria-label="Filter shoes by silhouette"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#EFECE6] rounded-sm w-fit"
          >
            {CATEGORY_TABS.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#FFFFFF] text-[#1A1918] shadow-xs'
                      : 'text-[#4A4640] hover:text-[#1A1918]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:flex-initial min-w-[210px]">
              <Search
                className="w-4 h-4 text-[#736D65] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search leather, last, model..."
                aria-label="Search formal shoewear catalog"
                className="w-full pl-9 pr-8 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-sm text-[#1A1918] placeholder:text-[#8A8378] focus:outline-none focus:border-[#6B2420]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#736D65] hover:text-[#1A1918] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#736D65]" aria-hidden="true" />
              <select
                aria-label="Filter by shoe last"
                value={selectedLast}
                onChange={(e) => onSelectLast(e.target.value as LastShape | 'ALL')}
                className="px-3 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-xs font-medium text-[#1A1918] focus:outline-none focus:border-[#6B2420] cursor-pointer"
              >
                <option value="ALL">All Lasts</option>
                <option value={LastShape.LAST_202}>Last 202 (Round)</option>
                <option value={LastShape.LAST_888}>Last 888 (Chisel)</option>
                <option value={LastShape.LAST_341}>Last 341 (Almond)</option>
              </select>
            </div>

            <select
              aria-label="Sort shoes"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="px-3 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-xs font-medium text-[#1A1918] focus:outline-none focus:border-[#6B2420] cursor-pointer"
            >
              <option value="featured">Sort: Atelier Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Alphabetical: A–Z</option>
            </select>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="py-16 text-center bg-[#FFFFFF] border border-[#E2DDD5] rounded-sm px-6">
            <p className="font-display text-2xl font-semibold text-[#1A1918] mb-2">
              No silhouettes match your current filter
            </p>
            <p className="text-sm text-[#4A4640] mb-6">
              Try clearing your search term or switching back to all Goodyear-welted lasts.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="px-5 py-2.5 bg-[#1A1918] text-[#F7F5F2] text-xs font-medium rounded-sm hover:bg-[#6B2420] transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => {
              const totalPairs = product.variants.reduce(
                (sum, variant) =>
                  sum + Object.values(variant.stockBySize).reduce((a, b) => a + b, 0),
                0,
              );

              return (
                <article
                  key={product.id}
                  className="group bg-[#FFFFFF] border border-[#E2DDD5] rounded-sm overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="block w-full aspect-[4/3] bg-[#EDE8E0] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#6B2420]"
                  >
                    <ImageWithFallback
                      src={product.imageUrl}
                      alt={`${product.name} in ${product.variants[0]?.name ?? 'calfskin'}`}
                      fallbackTitle={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-wider text-[#736D65] mb-2">
                        <span>
                          {product.category} <span aria-hidden="true">·</span> {product.last.split(' ')[0]} Last
                        </span>
                        <span className="font-mono-tabular">
                          {totalPairs > 0 ? 'In Stock' : 'Waitlist'}
                        </span>
                      </div>

                      <h3 className="text-[17px] font-semibold text-[#1A1918] leading-snug mb-1">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-left hover:text-[#6B2420] transition-colors cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h3>

                      <p className="text-sm text-[#5B564E] line-clamp-2 mb-4">
                        {product.subtitle}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#EFECE6] flex items-center justify-between gap-4">
                      <div>
                        <p className="font-mono-tabular text-[15px] font-semibold text-[#1A1918]">
                          ${product.priceUsd.toFixed(2)}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1.5" aria-label="Available leather finishes">
                          {product.variants.map((variant) => (
                            <span
                              key={variant.id}
                              title={variant.name}
                              className="w-3.5 h-3.5 rounded-full border border-[#D4CEC3]"
                              style={{ backgroundColor: variant.swatchHex }}
                            />
                          ))}
                          <span className="text-xs text-[#736D65] ml-1">
                            {product.variants.length} finishes
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="px-4 py-2 bg-[#EFECE6] text-[#1A1918] text-xs font-medium rounded-sm hover:bg-[#1A1918] hover:text-[#F7F5F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Select Size
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {isUnfiltered && (
              <article className="bg-[#EFECE6] border border-[#DED8CE] rounded-sm overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-[#E5E0D6] p-8 flex flex-col items-center justify-center border-b border-[#D8D2C8]">
                  <svg
                    viewBox="0 0 280 140"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full max-w-[230px] text-[#4A4640]"
                    aria-hidden="true"
                  >
                    <path
                      d="M28 104H244C254 104 260 95 253 86C239 69 205 64 168 61C135 58 107 26 78 26C56 26 42 44 35 66L28 104Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path d="M26 112H252" stroke="#6B2420" strokeWidth="1.5" strokeDasharray="4 4" />
                    <line x1="78" y1="16" x2="78" y2="122" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 3" opacity="0.6" />
                    <line x1="168" y1="45" x2="168" y2="122" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 3" opacity="0.6" />
                    <circle cx="78" cy="26" r="2.5" fill="#6B2420" />
                    <circle cx="168" cy="61" r="2.5" fill="#6B2420" />
                  </svg>
                  <span className="mt-3 text-[11px] font-mono-tabular tracking-wider uppercase text-[#5B564E]">
                    Last 202 · 888 · 341 Calibration
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#6B2420] mb-2">
                      <span>Atelier Service</span>
                      <span className="font-mono-tabular">UK / US / EU</span>
                    </div>
                    <h3 className="text-[17px] font-semibold text-[#1A1918] leading-snug mb-1">
                      Last Geometry &amp; Fitting Matrix
                    </h3>
                    <p className="text-sm text-[#4A4640] mb-4">
                      Compare forefoot taper, instep volume, and half-size conversions across
                      D, E, and F widths before selecting your pair.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#DCD6CB] flex items-center justify-between gap-4">
                    <span className="text-xs text-[#5B564E] font-mono-tabular">
                      5.5 – 13.0 UK
                    </span>
                    <button
                      type="button"
                      onClick={onOpenSizingGuide}
                      className="px-4 py-2 bg-[#1A1918] text-[#F7F5F2] text-xs font-medium rounded-sm hover:bg-[#6B2420] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Open Sizing Matrix
                    </button>
                  </div>
                </div>
              </article>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
