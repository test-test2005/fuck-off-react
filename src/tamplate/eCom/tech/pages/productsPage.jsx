import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import techData from '../data.js';
import Breadcrumbs from './breadcrumbs.jsx';
import { 
  LuSearch, 
  LuSlidersHorizontal, 
  LuStar, 
  LuShoppingCart, 
  LuCheck, 
  LuEye,
  LuCpu,
  LuHeart,
  LuZap,
  LuFilter
} from 'react-icons/lu';

/**
 * Tech E-Commerce Products Catalog Page
 * Supports two filter layout modes:
 * - layout="top": Horizontal filter control bar on top
 * - layout="left": Vertical sticky filter sidebar on the left
 */
export default function TechProductsPage(props) {
  let outlet = {};
  try {
    outlet = useOutletContext() || {};
  } catch (e) {
    outlet = {};
  }
  const onAddToCart = props.onAddToCart || outlet.onAddToCart;
  const onBuyNow = props.onBuyNow || outlet.onBuyNow;
  const onToggleWishlist = props.onToggleWishlist || outlet.onToggleWishlist;
  const isInWishlist = props.isInWishlist || outlet.isInWishlist || (() => false);
  const data = props.data || outlet.currentData || techData;
  const navigate = useNavigate();

  const [layout, setLayout] = useState(props.layout || 'top');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState(3000);
  const [sortBy, setSortBy] = useState('default');
  const [addedMap, setAddedMap] = useState({});

  useEffect(() => {
    if (props.layout) {
      setLayout(props.layout);
    }
  }, [props.layout]);

  const filteredItems = useMemo(() => {
    return data.items
      .filter((item) => {
        const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
        const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) ||
                              item.desc.toLowerCase().includes(search.toLowerCase());
        const matchesPrice = item.price <= maxPrice;
        return matchesCategory && matchesSearch && matchesPrice;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [data.items, selectedCategory, search, maxPrice, sortBy]);

  const handleAdd = (e, item) => {
    e.stopPropagation();
    setAddedMap((prev) => ({ ...prev, [item.id]: true }));
    if (onAddToCart) onAddToCart(item);
    setTimeout(() => {
      setAddedMap((prev) => ({ ...prev, [item.id]: false }));
    }, 2000);
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setMaxPrice(3000);
    setSortBy('default');
  };

  const hasActiveFilters = search || selectedCategory !== 'All' || maxPrice < 3000 || sortBy !== 'default';

  const renderProductCard = (item) => {
    const isAdded = !!addedMap[item.id];
    return (
      <div
        key={item.id}
        onClick={() => navigate(`/detail/${item.id}`)}
        className="card bg-base-100 border border-base-300 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:border-primary/50 transition-all duration-300 group cursor-pointer flex flex-col justify-between"
      >
        <div className="relative aspect-square overflow-hidden bg-base-200">
          <img
            src={item.image}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
          />
          <span className="badge badge-primary badge-sm text-primary-content font-bold absolute top-3 left-3 shadow-md">
            {item.discountBadge || "FLAGSHIP"}
          </span>

          {/* Wishlist Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onToggleWishlist) onToggleWishlist(item);
            }}
            title="Save to Wishlist"
            aria-label="Save to Wishlist"
            className="absolute top-3 right-3 btn btn-circle btn-xs bg-base-100/90 hover:bg-base-100 backdrop-blur-md shadow-md z-10"
          >
            <LuHeart className={isInWishlist(item.id) ? "fill-error text-error text-xs" : "text-base-content/70 text-xs"} />
          </button>

          <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/detail/${item.id}`);
              }}
              className="btn btn-xs sm:btn-sm btn-block bg-base-100/90 hover:bg-base-100 backdrop-blur-md rounded-xl text-xs gap-1 shadow-md font-semibold"
            >
              <LuEye /> View Tech Specs
            </button>
          </div>
        </div>

        <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-base-content/60">
              <span className="font-bold text-primary uppercase text-[11px] tracking-wider">
                {item.category}
              </span>
              <div className="flex items-center gap-1 text-warning font-semibold">
                <LuStar className="fill-warning text-xs" />
                <span>{item.rating}</span>
                <span className="text-base-content/50">({item.reviewsCount})</span>
              </div>
            </div>

            <h3 className="font-bold text-base text-base-content mt-1 group-hover:text-primary transition-colors line-clamp-1">
              {item.title}
            </h3>

            <p className="text-xs text-base-content/70 line-clamp-2 mt-1">
              {item.desc}
            </p>

            <div className="flex flex-wrap gap-1 pt-2">
              {item.specs?.map((s, idx) => (
                <span key={idx} className="badge badge-neutral badge-xs text-[10px]">
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-base-200 flex flex-wrap items-center justify-between gap-2 mt-3">
            <div>
              <span className="text-[10px] text-base-content/50 line-through block">
                ${item.originalPrice}
              </span>
              <span className="text-base font-black text-base-content font-mono">
                ${item.price}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={(e) => handleAdd(e, item)}
                className={`btn btn-xs rounded-xl font-bold gap-1 transition-all ${
                  isAdded ? "btn-success text-white" : "btn-primary shadow-xs"
                }`}
                title="Add to Cart"
              >
                {isAdded ? (
                  <>
                    <LuCheck className="text-xs" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <LuShoppingCart className="text-xs" />
                    <span>Add</span>
                  </>
                )}
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onBuyNow) onBuyNow(item);
                  else if (onAddToCart) { onAddToCart(item); navigate('/cart'); }
                }}
                className="btn btn-secondary btn-xs rounded-xl font-bold gap-1 shadow-xs"
                title="Buy Now"
              >
                <LuZap className="text-xs" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-16">
      {!props.hideBreadcrumbs && (
        <Breadcrumbs
          customCrumbs={[
            { label: 'E-Commerce', to: '/pages/ecom/tech' },
            { label: 'Tech Catalog', to: '/pages/ecom/tech/products', isCurrent: true }
          ]}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
        
        {/* Page Title & Layout Toggle */}
        <div className="border-b border-base-300 pb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="badge badge-primary badge-outline text-xs font-bold uppercase gap-1">
                <LuCpu className="text-xs" />
                <span>Full Hardware Catalog</span>
              </span>
            </div>
            <h1 className="text-3xl font-black text-base-content mt-1">Tech & Electronics Devices</h1>
            <p className="text-xs sm:text-sm text-base-content/70 mt-1">
              Browse our complete inventory of developer laptops, ANC audio, and flagship mobile devices.
            </p>
          </div>

          {/* Interactive Layout Switcher Button */}
          {!props.hideLayoutSwitcher && (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-base-content/60 hidden sm:inline">Filter Layout:</span>
              <div className="join border border-base-300 rounded-xl bg-base-100 p-0.5 shadow-xs">
                <button
                  onClick={() => setLayout('top')}
                  className={`btn btn-xs join-item font-bold ${layout === 'top' ? 'btn-primary' : 'btn-ghost'}`}
                  title="Show filters horizontally at the top"
                >
                  Top Filters
                </button>
                <button
                  onClick={() => setLayout('left')}
                  className={`btn btn-xs join-item font-bold ${layout === 'left' ? 'btn-primary' : 'btn-ghost'}`}
                  title="Show filters vertically on the left sidebar"
                >
                  Left Sidebar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* =========================================================================
            LAYOUT 1: TOP FILTER BAR
            ========================================================================= */}
        {layout === 'top' ? (
          <div className="space-y-8">
            {/* Top Horizontal Filter Bar */}
            <div className="bg-base-200/60 border border-base-300 rounded-3xl p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                
                {/* Search Input */}
                <div className="relative">
                  <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 text-sm" />
                  <input
                    type="text"
                    placeholder="Search tech items..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="input input-sm bg-base-100 border-base-300 rounded-xl pl-9 w-full text-xs"
                  />
                </div>

                {/* Category Filter */}
                <div>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="select select-sm bg-base-100 border-base-300 rounded-xl w-full text-xs font-semibold"
                  >
                    {data.categories.map((c) => (
                      <option key={c} value={c}>Category: {c}</option>
                    ))}
                  </select>
                </div>

                {/* Sort Dropdown */}
                <div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="select select-sm bg-base-100 border-base-300 rounded-xl w-full text-xs font-semibold"
                  >
                    <option value="default">Sort: Recommended</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                </div>

                {/* Price Range */}
                <div className="flex flex-col justify-center px-1">
                  <div className="flex justify-between text-[11px] font-bold text-base-content/70 mb-1">
                    <span>Max Price:</span>
                    <span className="text-primary font-black">${maxPrice}</span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="3000"
                    step="50"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="range range-primary range-xs"
                  />
                </div>

              </div>

              <div className="flex items-center justify-between text-xs text-base-content/60 pt-2 border-t border-base-300">
                <span>Showing <strong className="text-base-content">{filteredItems.length}</strong> verified devices</span>
                {hasActiveFilters && (
                  <button
                    onClick={resetFilters}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Reset All Filters
                  </button>
                )}
              </div>
            </div>

            {/* Catalog Grid */}
            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map(renderProductCard)}
              </div>
            ) : (
              <div className="card bg-base-200/50 p-12 text-center rounded-3xl border border-base-300 space-y-2">
                <h3 className="font-bold text-lg text-base-content">No hardware matched your criteria</h3>
                <p className="text-xs text-base-content/60">Try expanding your price range or clearing search keywords.</p>
              </div>
            )}
          </div>
        ) : (
          /* =========================================================================
             LAYOUT 2: LEFT SIDEBAR FILTERS
             ========================================================================= */
          <div className="flex flex-col lg:flex-row items-start gap-8">
            
            {/* Left Filter Sidebar */}
            <aside className="w-full lg:w-72 shrink-0 bg-base-200/50 border border-base-300 rounded-3xl p-6 space-y-6 lg:sticky lg:top-24">
              <div className="flex items-center justify-between pb-3 border-b border-base-300">
                <div className="flex items-center gap-2">
                  <LuSlidersHorizontal className="text-primary text-base" />
                  <h3 className="font-black text-sm uppercase tracking-wider text-base-content">Filters</h3>
                </div>
                {hasActiveFilters && (
                  <button
                    onClick={resetFilters}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Search Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/70">Search Products</label>
                <div className="relative">
                  <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40 text-xs" />
                  <input
                    type="text"
                    placeholder="Search keywords..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="input input-sm bg-base-100 border-base-300 rounded-xl pl-8 w-full text-xs"
                  />
                </div>
              </div>

              {/* Category Pills List */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-base-content/70">Categories</label>
                <div className="flex flex-col gap-1">
                  {data.categories.map((c) => {
                    const count = c === 'All' 
                      ? data.items.length 
                      : data.items.filter(it => it.category === c).length;
                    const isSelected = selectedCategory === c;
                    return (
                      <button
                        key={c}
                        onClick={() => setSelectedCategory(c)}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all text-left ${
                          isSelected
                            ? 'bg-primary text-primary-content font-bold shadow-xs'
                            : 'text-base-content/80 hover:bg-base-200 hover:text-base-content'
                        }`}
                      >
                        <span>{c}</span>
                        <span className={`badge badge-xs font-mono font-bold ${
                          isSelected ? 'badge-neutral text-white' : 'badge-ghost text-base-content/60'
                        }`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Range Slider */}
              <div className="space-y-2 pt-2 border-t border-base-300">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-base-content/70">Max Price:</span>
                  <span className="text-primary font-black">${maxPrice}</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="3000"
                  step="50"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="range range-primary range-xs"
                />
                <div className="flex justify-between text-[10px] text-base-content/50 font-bold">
                  <span>$100</span>
                  <span>$3,000</span>
                </div>
              </div>
            </aside>

            {/* Right Main Catalog Content */}
            <div className="flex-1 w-full space-y-6">
              {/* Toolbar: Result Counts, Active Filters & Sort */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-base-200/40 p-4 rounded-2xl border border-base-300">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-base-content/70 font-semibold">
                    Showing <strong className="text-base-content font-bold">{filteredItems.length}</strong> items
                  </span>
                  {selectedCategory !== 'All' && (
                    <span className="badge badge-sm badge-primary gap-1 font-bold">
                      {selectedCategory}
                      <button onClick={() => setSelectedCategory('All')} className="text-xs hover:opacity-75">×</button>
                    </span>
                  )}
                  {maxPrice < 3000 && (
                    <span className="badge badge-sm badge-secondary gap-1 font-bold">
                      &le; ${maxPrice}
                      <button onClick={() => setMaxPrice(3000)} className="text-xs hover:opacity-75">×</button>
                    </span>
                  )}
                  {search && (
                    <span className="badge badge-sm badge-neutral gap-1 font-bold text-white">
                      "{search}"
                      <button onClick={() => setSearch('')} className="text-xs hover:opacity-75">×</button>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <span className="text-xs text-base-content/60 font-semibold hidden sm:inline">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="select select-xs bg-base-100 border-base-300 rounded-xl text-xs font-bold"
                  >
                    <option value="default">Recommended</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                </div>
              </div>

              {/* Products Grid */}
              {filteredItems.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredItems.map(renderProductCard)}
                </div>
              ) : (
                <div className="card bg-base-200/50 p-12 text-center rounded-3xl border border-base-300 space-y-2">
                  <h3 className="font-bold text-lg text-base-content">No hardware matched your criteria</h3>
                  <p className="text-xs text-base-content/60">Try expanding your price range or clearing search keywords.</p>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
