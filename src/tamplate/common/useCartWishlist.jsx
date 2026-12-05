import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { toast as notifyToast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

/**
 * Universal Cart and Wishlist Context & Standalone Hook
 * 
 * Works in two ways:
 * 1. As a React Context Provider: Wrap your App with <CartWishlistProvider>
 *    and call useCartWishlist() in any child component.
 * 2. Standalone Hook: Call useCartWishlist() directly anywhere even without
 *    a provider; it keeps cart and wishlist state in memory.
 */

export const CartWishlistContext = createContext(null);

export function CartWishlistProvider({ children, initialCart, initialWishlist }) {
  const [cart, setCart] = useState(() => initialCart ?? []);
  const [wishlist, setWishlist] = useState(() => initialWishlist ?? []);

  const showToast = useCallback((message, type = 'info') => {
    const options = { position: 'bottom-right', autoClose: 2600 };
    if (type === 'success') {
      notifyToast.success(message, options);
    } else if (type === 'error') {
      notifyToast.error(message, options);
    } else {
      notifyToast.info(message, options);
    }
  }, []);

  const closeToast = useCallback(() => notifyToast.dismiss(), []);

  // Cart operations
  const addToCart = useCallback((item, quantity = 1, notify = true) => {
    if (!item) return;
    const addQty = Math.max(1, Number(quantity) || 1);
    
    setCart((prev) => {
      const existingIndex = prev.findIndex((i) => i.id === item.id);
      if (existingIndex > -1) {
        const next = [...prev];
        const currentQty = Number(next[existingIndex].quantity) || 1;
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: currentQty + addQty
        };
        return next;
      }
      return [...prev, { ...item, quantity: addQty }];
    });

    if (notify) {
      showToast(`Added to cart: ${item.title || item.name || 'Item'}`, 'success');
    }
  }, [showToast]);

  const updateCartQty = useCallback((id, quantity) => {
    const nextQty = Number(quantity);
    if (isNaN(nextQty) || nextQty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== id));
    } else {
      setCart((prev) =>
        prev.map((i) => (i.id === id ? { ...i, quantity: nextQty } : i))
      );
    }
  }, []);

  const removeFromCart = useCallback((id, notify = true) => {
    const target = cart.find((item) => item.id === id);
    if (notify && target) {
      showToast(`Removed from cart: ${target.title || target.name || 'Item'}`, 'info');
    }
    setCart((prev) => prev.filter((item) => item.id !== id));
  }, [cart, showToast]);

  const clearCart = useCallback((notify = false) => {
    setCart([]);
    if (notify) {
      showToast('Cart cleared', 'info');
    }
  }, [showToast]);

  const buyNow = useCallback((item, onNavigate, quantity = 1) => {
    if (!item) return;
    if (typeof onNavigate === 'number') {
      quantity = onNavigate;
      onNavigate = undefined;
    }
    addToCart(item, quantity, false);
    showToast(`Proceeding to checkout: ${item.title || item.name || 'Item'}`, 'success');
    if (typeof onNavigate === 'function') {
      onNavigate('/cart');
    }
  }, [addToCart, showToast]);

  // Wishlist operations
  const isInWishlist = useCallback((id) => {
    return wishlist.some((item) => item.id === id);
  }, [wishlist]);

  const addToWishlist = useCallback((item, notify = true) => {
    if (!item) return;
    const exists = wishlist.some((savedItem) => savedItem.id === item.id);
    if (!exists && notify) {
      showToast(`Saved to wishlist: ${item.title || item.name || 'Item'}`, 'success');
    }
    setWishlist((prev) => {
      if (prev.some((i) => i.id === item.id)) return prev;
      return [...prev, item];
    });
  }, [wishlist, showToast]);

  const removeFromWishlist = useCallback((id, notify = true) => {
    const target = wishlist.find((item) => item.id === id);
    if (notify && target) {
      showToast(`Removed from wishlist: ${target.title || target.name || 'Item'}`, 'info');
    }
    setWishlist((prev) => prev.filter((item) => item.id !== id));
  }, [wishlist, showToast]);

  const toggleWishlist = useCallback((item, notify = true) => {
    if (!item) return;
    const exists = wishlist.some((savedItem) => savedItem.id === item.id);
    if (notify) {
      showToast(
        `${exists ? 'Removed from wishlist' : 'Saved to wishlist'}: ${item.title || item.name || 'Item'}`,
        exists ? 'info' : 'success'
      );
    }
    setWishlist((prev) => (
      exists
        ? prev.filter((savedItem) => savedItem.id !== item.id)
        : [...prev, item]
    ));
  }, [wishlist, showToast]);

  const clearWishlist = useCallback((notify = false) => {
    setWishlist([]);
    if (notify) {
      showToast('Wishlist cleared', 'info');
    }
  }, [showToast]);

  // Computed metrics
  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  }, [cart]);

  const wishlistCount = useMemo(() => {
    return wishlist.length;
  }, [wishlist]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const price = Number(item.price) || 0;
      const qty = Number(item.quantity) || 1;
      return sum + price * qty;
    }, 0);
  }, [cart]);

  const value = useMemo(() => ({
    // State
    cart,
    wishlist,
    cartCount,
    wishlistCount,
    cartSubtotal,

    // Aliases matching template props
    onAddToCart: addToCart,
    onBuyNow: buyNow,
    onToggleWishlist: toggleWishlist,
    onRemoveFromWishlist: removeFromWishlist,
    onUpdateCartQty: updateCartQty,
    onRemoveFromCart: removeFromCart,

    // Cart actions
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    buyNow,

    // Wishlist actions
    isInWishlist,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    clearWishlist,

    // Toast actions
    showToast,
    closeToast
  }), [
    cart,
    wishlist,
    cartCount,
    wishlistCount,
    cartSubtotal,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    buyNow,
    isInWishlist,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    clearWishlist,
    showToast,
    closeToast
  ]);

  return (
    <CartWishlistContext.Provider value={value}>
      {children}
      <ToastContainer
        position="bottom-right"
        autoClose={2600}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"
      />
    </CartWishlistContext.Provider>
  );
}

/**
 * Primary hook to access cart & wishlist.
 * If used outside CartWishlistProvider, it gracefully falls back to local component state.
 */
export function useCartWishlist() {
  const context = useContext(CartWishlistContext);
  if (context) return context;

  // Fallback for standalone usage without Provider
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const options = { position: 'bottom-right', autoClose: 2600 };
    if (type === 'success') {
      notifyToast.success(message, options);
    } else if (type === 'error') {
      notifyToast.error(message, options);
    } else {
      notifyToast.info(message, options);
    }
  }, []);

  const addToCart = useCallback((item, quantity = 1, notify = true) => {
    if (!item) return;
    const addQty = Math.max(1, Number(quantity) || 1);
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.id === item.id);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: (Number(next[idx].quantity) || 1) + addQty };
        return next;
      }
      return [...prev, { ...item, quantity: addQty }];
    });
    if (notify) {
      showToast(`Added to cart: ${item.title || item.name || 'Item'}`, 'success');
    }
  }, [showToast]);

  const updateCartQty = useCallback((id, quantity) => {
    const qty = Number(quantity);
    if (isNaN(qty) || qty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== id));
    } else {
      setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));
    }
  }, []);

  const removeFromCart = useCallback((id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
    showToast('Removed from cart', 'info');
  }, [showToast]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const isInWishlist = useCallback((id) => {
    return wishlist.some((i) => i.id === id);
  }, [wishlist]);

  const toggleWishlist = useCallback((item) => {
    if (!item) return;
    const exists = wishlist.some((savedItem) => savedItem.id === item.id);
    showToast(
      `${exists ? 'Removed from wishlist' : 'Saved to wishlist'}: ${item.title || item.name || 'Item'}`,
      exists ? 'info' : 'success'
    );
    setWishlist((prev) => (
      exists
        ? prev.filter((savedItem) => savedItem.id !== item.id)
        : [...prev, item]
    ));
  }, [wishlist, showToast]);

  const removeFromWishlist = useCallback((id) => {
    setWishlist((prev) => prev.filter((i) => i.id !== id));
    showToast('Removed from wishlist', 'info');
  }, [showToast]);

  const buyNow = useCallback((item, onNavigate, quantity = 1) => {
    if (!item) return;
    if (typeof onNavigate === 'number') {
      quantity = onNavigate;
      onNavigate = undefined;
    }
    addToCart(item, quantity, false);
    showToast(`Proceeding to checkout: ${item.title || item.name || 'Item'}`, 'success');
    if (typeof onNavigate === 'function') onNavigate('/cart');
  }, [addToCart, showToast]);

  const cartCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const wishlistCount = wishlist.length;
  const cartSubtotal = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);

  return {
    cart,
    wishlist,
    cartCount,
    wishlistCount,
    cartSubtotal,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    buyNow,
    isInWishlist,
    toggleWishlist,
    removeFromWishlist,
    onAddToCart: addToCart,
    onBuyNow: buyNow,
    onToggleWishlist: toggleWishlist,
    onRemoveFromWishlist: removeFromWishlist,
    onUpdateCartQty: updateCartQty,
    onRemoveFromCart: removeFromCart,
    showToast,
    closeToast: () => notifyToast.dismiss()
  };
}

export const useCart = () => {
  const { cart, cartCount, cartSubtotal, addToCart, updateCartQty, removeFromCart, clearCart, buyNow } = useCartWishlist();
  return { cart, cartCount, cartSubtotal, addToCart, updateCartQty, removeFromCart, clearCart, buyNow };
};

export const useWishlist = () => {
  const { wishlist, wishlistCount, isInWishlist, addToWishlist, removeFromWishlist, toggleWishlist, clearWishlist } = useCartWishlist();
  return { wishlist, wishlistCount, isInWishlist, addToWishlist, removeFromWishlist, toggleWishlist, clearWishlist };
};

export default useCartWishlist;
