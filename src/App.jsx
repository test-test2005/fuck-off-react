import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate, useMatches, Link } from 'react-router-dom';
import { DOMAINS, getDomainData } from './data/domainData.js';
import { CartWishlistProvider, useCartWishlist } from './tamplate/common/useCartWishlist.jsx';

// Common Components
import HeaderTop from './tamplate/common/headerTop.jsx';
import Nav from './tamplate/common/nav.jsx';
import Footer from './tamplate/common/footer.jsx';

/**
 * Inner Application Layout
 * Consumes CartWishlistContext and manages domain switching and theme.
 */
function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const matches = useMatches();
  const currentMatch = matches[matches.length - 1];
  const cartStore = useCartWishlist();

  // Detect active domain based on router configuration, URL path, or retained state
  const detectDomainFromPath = (path, handle) => {
    if (handle?.domain) return handle.domain;
    if (path.includes('/food')) return 'food';
    if (path.includes('/fashion')) return 'fashion';
    if (path.includes('/school')) return 'school';
    if (path.includes('/collage') || path.includes('/college')) return 'collage';
    if (path.includes('/itfirm') || path.includes('/itfra')) return 'itfirm';
    if (path.includes('/hospital') || path.includes('/medical')) return 'hospital';
    if (path.includes('/tech')) return 'tech';

    // Detect domain from item id in /detail/:id or /product/:id
    const detailMatch = path.match(/\/(detail|product)\/(\d+)/);
    if (detailMatch) {
      const id = Number(detailMatch[2]);
      if (id >= 200 && id < 300) return 'tech';
      if (id >= 300 && id < 400) return 'food';
      if (id >= 400 && id < 500) return 'fashion';
      if (id >= 500 && id < 600) return 'school';
      if (id >= 600 && id < 700) return 'collage';
      if (id >= 700 && id < 800) return 'itfirm';
      if (id >= 800 && id < 900) return 'hospital';
    }

    return null; // Retain current active domain on neutral routes (/cart, /login, /about, /contact, /)
  };

  const [activeDomain, setActiveDomain] = useState(() => 
    detectDomainFromPath(location.pathname, currentMatch?.handle) || 'tech'
  );

  // Sync domain state if path or router handle changes
  useEffect(() => {
    const matched = detectDomainFromPath(location.pathname, currentMatch?.handle);
    if (matched && matched !== activeDomain) {
      setActiveDomain(matched);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname, currentMatch?.handle, activeDomain]);

  const currentData = getDomainData(activeDomain);
  const isEcom = currentData.type === 'ecom';

  const handleDomainChange = (newKey) => {
    setActiveDomain(newKey);
  };

  const handleBuyNow = (item, quantity = 1) => {
    cartStore.buyNow(item, (path) => navigate(path), quantity);
  };

  // Outlet context package for all child routes and components
  const contextValue = {
    activeDomain,
    currentData,
    currentJob: currentData,
    isEcom,
    cart: cartStore.cart,
    wishlist: cartStore.wishlist,
    cartCount: cartStore.cartCount,
    wishlistCount: cartStore.wishlistCount,
    cartSubtotal: cartStore.cartSubtotal,
    onAddToCart: cartStore.addToCart,
    onBuyNow: handleBuyNow,
    onToggleWishlist: cartStore.toggleWishlist,
    onRemoveFromWishlist: cartStore.removeFromWishlist,
    onUpdateCartQty: cartStore.updateCartQty,
    onRemoveFromCart: cartStore.removeFromCart,
    isInWishlist: cartStore.isInWishlist,
    addToCart: cartStore.addToCart,
    toggleWishlist: cartStore.toggleWishlist,
    removeFromWishlist: cartStore.removeFromWishlist,
    updateCartQty: cartStore.updateCartQty,
    removeFromCart: cartStore.removeFromCart
  };

  // Determine if the current view is a standalone component hub (no website header/footer)
  // or a full website template.
  const isComponentHub = 
    currentMatch?.handle?.isComponentHub !== undefined
      ? currentMatch.handle.isComponentHub
      : (location.pathname.startsWith('/components') || location.pathname.startsWith('/daisyui'));

  if (isComponentHub) {
    return (
      <div className="min-h-screen bg-base-100 text-base-content font-sans w-full max-w-full overflow-x-hidden">
        <Outlet context={contextValue} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-100 text-base-content flex flex-col font-sans transition-colors duration-200 w-full max-w-full overflow-x-hidden">
      
      {/* COMMON HEADER TOP */}
      <HeaderTop
        phone={currentData.phone}
        email={currentData.email}
        cartCount={cartStore.cartCount}
        wishlistCount={cartStore.wishlistCount}
        domainTitle={currentData.brand}
        isEcom={isEcom}
      />

      {/* COMMON NAVBAR */}
      <Nav
        brand={currentData.brand}
        activeDomain={activeDomain}
        onDomainChange={handleDomainChange}
        cartCount={cartStore.cartCount}
      />

      {/* ACTIVE ROUTE OUTLET */}
      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        <Outlet context={contextValue} />
      </main>

      {/* COMMON FOOTER */}
      <Footer
        brand={currentData.brand}
        phone={currentData.phone}
        email={currentData.email}
        address={currentData.address}
        domainType={currentData.type}
      />

    </div>
  );
}

/**
 * Root App Component wrapped with CartWishlistProvider
 */
export default function App() {
  return (
    <CartWishlistProvider>
      <AppLayout />
    </CartWishlistProvider>
  );
}
