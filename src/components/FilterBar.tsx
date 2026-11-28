import React from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { Category, FilterState, SortOption, ToneKey } from '../types';
import { TONE_LABELS } from '../data/defaults';

interface FilterBarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  totalResults: number;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const CATEGORIES: { value: 'all' | Category; label: string }[] = [
  { value: 'all', label: 'All Pieces' },
  { value: 'sunglasses', label: 'Sunglasses' },
  { value: 'watches', label: 'Timepieces' },
  { value: 'purses', label: 'Purses & Leather' },
];

const PRICE_PRESETS = [
  { label: 'Any Price', min: '', max: '' },
  { label: 'Under ₹5,000', min: '', max: '5000' },
  { label: '₹5,000 – ₹10,000', min: '5000', max: '10000' },
  { label: '₹10,000+', min: '10000', max: '' },
];

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onChange,
  onReset,
  totalResults,
  searchInputRef,
}) => {
  const [expanded, setExpanded] = React.useState(false);

  const activeCustomCount =
    (filters.department !== 'all' ? 1 : 0) +
    (filters.minPrice || filters.maxPrice ? 1 : 0) +
    (filters.tone !== 'all' ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0);

  const hasAnyFilter =
    activeCustomCount > 0 ||
    filters.category !== 'all' ||
    filters.search.trim() !== '' ||
    filters.sortBy !== 'featured';

  return (
    <section aria-label="Product filtering and search" className="mb-8">
      <div className="bg-white border border-[#E5E0D5] rounded-md p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Category Segmented Tabs */}
          <div className="flex items-center gap-1 p-1 bg-[#F4F1EA] rounded-md overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => onChange({ ...filters, category: cat.value })}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filters.category === cat.value
                    ? 'bg-[#141416] text-[#E4C773]'
                    : 'text-[#57534E] hover:text-[#141416]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search, Sort & Custom Filters Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={filters.search}
                onChange={(e) => onChange({ ...filters, search: e.target.value })}
                placeholder="Search pieces, materials..."
                className="w-full pl-9 pr-8 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
              />
              {filters.search && (
                <button
                  type="button"
                  onClick={() => onChange({ ...filters, search: '' })}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#141416] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              aria-label="Sort products"
              value={filters.sortBy}
              onChange={(e) => onChange({ ...filters, sortBy: e.target.value as SortOption })}
              className="py-2 px-3 text-xs font-medium bg-[#FAF9F6] border border-[#E5E0D5] rounded text-[#141416] focus:outline-none focus:border-[#9E7B23] cursor-pointer"
            >
              <option value="featured">Sort: Curated Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="newest">Newest Additions</option>
            </select>

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                expanded || activeCustomCount > 0
                  ? 'bg-[#141416] text-[#E4C773] border-[#141416]'
                  : 'bg-white text-[#141416] border-[#E5E0D5] hover:border-[#9E7B23]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Custom Filters</span>
              {activeCustomCount > 0 && (
                <span className="font-mono tabular-nums text-[11px]">({activeCustomCount})</span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Custom Filters Drawer */}
        {expanded && (
          <div className="mt-4 pt-4 border-t border-[#E5E0D5] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Vault Selection */}
            <div>
              <div className="text-xs font-semibold text-[#57534E] mb-2">Vault Collection</div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { value: 'all', label: 'All Vaults' },
                  { value: 'men', label: "Gentlemen's" },
                  { value: 'women', label: 'Ladies' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...filters,
                        department: opt.value as FilterState['department'],
                      })
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer ${
                      filters.department === opt.value
                        ? 'bg-[#141416] text-white border-[#141416]'
                        : 'bg-[#FAF9F6] text-[#44403C] border-[#E5E0D5] hover:border-[#9E7B23]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <div className="text-xs font-semibold text-[#57534E] mb-2">Price Range (INR)</div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {PRICE_PRESETS.map((preset) => {
                  const active = filters.minPrice === preset.min && filters.maxPrice === preset.max;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        onChange({ ...filters, minPrice: preset.min, maxPrice: preset.max })
                      }
                      className={`px-2.5 py-1 text-xs rounded border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#141416] text-white border-[#141416]'
                          : 'bg-[#FAF9F6] text-[#44403C] border-[#E5E0D5] hover:border-[#9E7B23]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  placeholder="Min ₹"
                  value={filters.minPrice}
                  onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
                  className="px-2.5 py-1.5 text-xs bg-[#FAF9F6] border border-[#E5E0D5] rounded tabular-nums focus:outline-none focus:border-[#9E7B23]"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Max ₹"
                  value={filters.maxPrice}
                  onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
                  className="px-2.5 py-1.5 text-xs bg-[#FAF9F6] border border-[#E5E0D5] rounded tabular-nums focus:outline-none focus:border-[#9E7B23]"
                />
              </div>
            </div>

            {/* Signature Finish / Tone */}
            <div>
              <div className="text-xs font-semibold text-[#57534E] mb-2">Signature Finish</div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onChange({ ...filters, tone: 'all' })}
                  className={`px-2.5 py-1.5 text-xs rounded border transition-colors cursor-pointer ${
                    filters.tone === 'all'
                      ? 'bg-[#141416] text-white border-[#141416]'
                      : 'bg-[#FAF9F6] text-[#44403C] border-[#E5E0D5]'
                  }`}
                >
                  All
                </button>
                {(Object.keys(TONE_LABELS) as ToneKey[]).map((toneKey) => {
                  const t = TONE_LABELS[toneKey];
                  const active = filters.tone === toneKey;
                  return (
                    <button
                      key={toneKey}
                      type="button"
                      onClick={() => onChange({ ...filters, tone: active ? 'all' : toneKey })}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#141416] text-white border-[#141416]'
                          : 'bg-[#FAF9F6] text-[#44403C] border-[#E5E0D5] hover:border-[#9E7B23]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: t.swatch }}
                      />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rating & Availability */}
            <div className="flex flex-col justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#57534E] mb-2">Minimum Rating</div>
                <div className="flex gap-1.5">
                  {[
                    { val: 0, label: 'Any' },
                    { val: 4.5, label: '4.5+' },
                    { val: 4.8, label: '4.8+' },
                  ].map((r) => (
                    <button
                      key={r.val}
                      type="button"
                      onClick={() => onChange({ ...filters, minRating: r.val })}
                      className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer tabular-nums ${
                        filters.minRating === r.val
                          ? 'bg-[#141416] text-white border-[#141416]'
                          : 'bg-[#FAF9F6] text-[#44403C] border-[#E5E0D5]'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#141416] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={filters.inStockOnly}
                  onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
                  className="w-4 h-4 accent-[#6E0D25] rounded cursor-pointer"
                />
                <span>Show In-Vault Pieces Only</span>
              </label>
            </div>
          </div>
        )}

        {/* Results Meta & Active Filter Clear */}
        <div className="mt-3 pt-3 border-t border-[#EFECE4] flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
          <span className="tabular-nums">
            Showing <strong className="text-[#141416]">{totalResults}</strong> curated{' '}
            {totalResults === 1 ? 'piece' : 'pieces'}
            {filters.department !== 'all'
              ? ` · ${filters.department === 'men' ? "Gentlemen's Vault" : 'Ladies Vault'}`
              : ''}
            {filters.tone !== 'all' ? ` · ${TONE_LABELS[filters.tone].label} finish` : ''}
            {filters.inStockOnly ? ' · In stock only' : ''}
          </span>

          {hasAnyFilter && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-[#6E0D25] hover:underline font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
