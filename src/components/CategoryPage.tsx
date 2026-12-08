import { useMemo, useState } from 'react';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { useMall } from '../context/MallContext';
import { ProductCard } from './ProductCard';

export function CategoryPage() {
  const {
    categories,
    selectedCategoryId,
    openCategoryPage,
    products,
    setCurrentView,
  } = useMall();

  const [selectedSub, setSelectedSub] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating' | 'bestselling'>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) || categories[0],
    [categories, selectedCategoryId]
  );

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => p.categoryId === activeCategory?.id);
    if (selectedSub !== 'All') {
      list = list.filter((p) => p.subcategory === selectedSub);
    }
    if (inStockOnly) {
      list = list.filter((p) => p.inStock && p.quantity > 0);
    }
    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.discountPrice - b.discountPrice);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.discountPrice - a.discountPrice);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === 'bestselling') return [...list].sort((a, b) => b.totalUnitsSold - a.totalUnitsSold);
    return list;
  }, [products, activeCategory?.id, selectedSub, inStockOnly, sortBy]);

  if (!activeCategory) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Department Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => setCurrentView('home')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-blue-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Mall Home</span>
        </button>

        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                openCategoryPage(cat.id);
                setSelectedSub('All');
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                cat.id === activeCategory.id
                  ? 'bg-blue-700 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Category Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-white">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-400">
              Department Wing
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold mt-2">{activeCategory.name}</h1>
            <p className="text-sm text-slate-300 mt-3 max-w-xl">
              {activeCategory.description}
            </p>
          </div>
          <div className="md:col-span-5 min-h-[200px]">
            <img
              src={activeCategory.bannerImage}
              alt={activeCategory.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Subcategory Filters & Sorting Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
          <button
            onClick={() => setSelectedSub('All')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              selectedSub === 'All'
                ? 'bg-slate-900 dark:bg-blue-700 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            All Items
          </button>
          {activeCategory.subcategories.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSub(sub)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
                selectedSub === sub
                  ? 'bg-slate-900 dark:bg-blue-700 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>In Stock Only</span>
          </label>

          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="bestselling">Best Selling</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No products found in &quot;{selectedSub}&quot;
          </p>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Try viewing all items in {activeCategory.name} or reset your availability filter.
          </p>
          <button
            onClick={() => {
              setSelectedSub('All');
              setInStockOnly(false);
            }}
            className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg"
          >
            Reset Department Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
