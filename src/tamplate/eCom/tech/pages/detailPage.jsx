import React, { useState } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import techData from '../data.js';
import Breadcrumbs from './breadcrumbs.jsx';
import ImageZoom from './imageZoom.jsx';
import { LuStar, LuShoppingCart, LuCheck, LuShieldCheck, LuZap, LuTruck, LuHeart } from 'react-icons/lu';

export default function TechDetailPage({
  product: propProduct,
  onAddToCart: propAddToCart,
  onBuyNow: propBuyNow,
  onToggleWishlist: propToggleWishlist,
  isInWishlist: propIsInWishlist
}) {
  let params = {};
  try { params = useParams() || {}; } catch (e) {}
  let outlet = {};
  try { outlet = useOutletContext() || {}; } catch (e) {}
  let nav;
  try { nav = useNavigate(); } catch (e) {
    nav = (to) => { if (typeof window !== 'undefined') window.location.href = to; };
  }
  const navigate = nav;

  const onAddToCart = propAddToCart || outlet.onAddToCart;
  const onBuyNow = propBuyNow || outlet.onBuyNow;
  const onToggleWishlist = propToggleWishlist || outlet.onToggleWishlist;
  const isInWishlist = propIsInWishlist || outlet.isInWishlist || (() => false);

  const [added, setAdded] = useState(false);

  const itemId = Number(params.id) || (propProduct ? propProduct.id : 201);
  const item = propProduct || techData.items.find((i) => i.id === itemId) || techData.items[0];

  const handleAdd = () => {
    setAdded(true);
    if (onAddToCart) onAddToCart(item);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuy = () => {
    if (onBuyNow) {
      onBuyNow(item);
    } else {
      if (onAddToCart) onAddToCart(item);
      navigate('/cart');
    }
  };

  const isWished = isInWishlist(item.id);

  return (
    <div className="space-y-8 pb-16">
      <Breadcrumbs
        customCrumbs={[
          { label: 'Tech Store', to: '/pages/ecom/tech' },
          { label: 'Products', to: '/pages/ecom/tech/products' },
          { label: item.title, to: `/pages/ecom/tech/detail/${item.id}`, isCurrent: true }
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <ImageZoom src={item.image} alt={item.title} aspectRatio="aspect-4/3" />
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="badge badge-primary badge-sm font-bold uppercase">{item.category}</span>
                {item.discountBadge && <span className="badge badge-warning badge-sm font-semibold">{item.discountBadge}</span>}
              </div>
              <h1 className="text-3xl font-black text-base-content">{item.title}</h1>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center text-warning">
                  {[...Array(5)].map((_, i) => (
                    <LuStar key={i} className="text-xs fill-warning" />
                  ))}
                </div>
                <span className="text-xs font-bold text-base-content/80">({item.reviewsCount} Customer Reviews)</span>
              </div>
            </div>

            <p className="text-sm text-base-content/80 leading-relaxed font-normal">{item.desc}</p>

            {item.specs && (
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-base-content/60">Hardware Specifications</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-base-content/80 font-medium">
                  {item.specs.map((sp, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 p-2 bg-base-200/50 rounded-lg">
                      <LuCheck className="text-primary text-xs" />
                      <span>{sp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-base-300 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs text-base-content/60">Retail Price</span>
                <div className="text-3xl font-black text-primary font-mono">${item.price}</div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                <button
                  onClick={() => onToggleWishlist && onToggleWishlist(item)}
                  className="btn btn-outline btn-circle btn-sm"
                  title="Save to Wishlist"
                >
                  <LuHeart className={isWished ? "fill-error text-error text-sm" : "text-base-content/70 text-sm"} />
                </button>
                <button
                  onClick={handleAdd}
                  className="btn btn-outline btn-sm font-bold gap-2"
                >
                  {added ? <LuCheck className="text-success" /> : <LuShoppingCart />}
                  <span>{added ? 'Added to Cart' : 'Add to Cart'}</span>
                </button>
                <button
                  onClick={handleBuy}
                  className="btn btn-primary btn-sm font-bold gap-2 shadow-xs"
                >
                  <LuZap />
                  <span>Buy Now</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
