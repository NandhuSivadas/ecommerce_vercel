import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_STORE_SETTINGS, LIFESTYLE_COLLECTIONS } from '../data/catalog.js';
import { fetchStoreBootstrap } from '../services/storeService.js';

const StoreContext = createContext(null);

const CART_KEY = 'nexora_cart_v1';
const WISHLIST_KEY = 'nexora_wishlist_v1';
const COMPARE_KEY = 'nexora_compare_v1';
const RECENT_KEY = 'nexora_recently_viewed_v1';
const BUNDLE_KEY = 'nexora_bundle_v1';

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [dataMode, setDataMode] = useState('loading');
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_STORE_SETTINGS);
  const [lifestyles, setLifestyles] = useState(LIFESTYLE_COLLECTIONS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [cart, setCart] = useState(() => readLS(CART_KEY, []));
  const [wishlist, setWishlist] = useState(() => readLS(WISHLIST_KEY, []));
  const [compareIds, setCompareIds] = useState(() => readLS(COMPARE_KEY, []));
  const [recentlyViewedIds, setRecentlyViewedIds] = useState(() => readLS(RECENT_KEY, []));
  const [bundleIds, setBundleIds] = useState(() => readLS(BUNDLE_KEY, []));
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  const refreshStore = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStoreBootstrap();
      setDataMode(data.mode);
      setCategories(data.categories);
      setBrands(data.brands);
      setProducts(data.products);
      setBanners(data.banners);
      setCoupons(data.coupons);
      setSettings(data.settings || DEFAULT_STORE_SETTINGS);
      setLifestyles(data.lifestyles || LIFESTYLE_COLLECTIONS);
    } catch (err) {
      setError(err.message || 'Failed to load NEXORA catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds));
  }, [compareIds]);

  useEffect(() => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recentlyViewedIds));
  }, [recentlyViewedIds]);

  useEffect(() => {
    localStorage.setItem(BUNDLE_KEY, JSON.stringify(bundleIds));
  }, [bundleIds]);

  const addToCart = useCallback(
    (product, quantity = 1, variant = null) => {
      if (!product || product.stock_quantity <= 0) {
        showToast('This item is currently out of stock.', 'error');
        return;
      }
      const qty = Math.max(1, Number(quantity) || 1);
      const variantId = variant?.id || null;
      const variantLabel = variant ? `${variant.variant_type}: ${variant.variant_value}` : '';
      const unitPrice = Math.max(0, Number(product.price) + Number(variant?.price_delta || 0));

      setCart((prev) => {
        const existingIdx = prev.findIndex(
          (item) => item.product_id === product.id && (item.variant_id || null) === variantId
        );
        if (existingIdx > -1) {
          const next = [...prev];
          const updatedQty = Math.min(product.stock_quantity, next[existingIdx].quantity + qty);
          next[existingIdx] = { ...next[existingIdx], quantity: updatedQty };
          return next;
        }
        return [
          ...prev,
          {
            product_id: product.id,
            slug: product.slug,
            name: product.name,
            brand_name: product.brand?.name || '',
            thumbnail_url: product.thumbnail_url,
            unit_price: unitPrice,
            original_price: Number(product.original_price) + Number(variant?.price_delta || 0),
            stock_quantity: product.stock_quantity,
            variant_id: variantId,
            variant_label: variantLabel,
            quantity: Math.min(product.stock_quantity, qty),
          },
        ];
      });
      showToast(`Added "${product.name}" to cart`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((productId, variantId, newQty) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product_id === productId && (item.variant_id || null) === (variantId || null)) {
            if (newQty <= 0) return null;
            return { ...item, quantity: Math.min(item.stock_quantity || 50, newQty) };
          }
          return item;
        })
        .filter(Boolean)
    );
  }, []);

  const removeFromCart = useCallback((productId, variantId = null) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product_id === productId && (item.variant_id || null) === (variantId || null))
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast('Removed from wishlist', 'info');
          return prev.filter((id) => id !== productId);
        }
        showToast('Saved to wishlist');
        return [productId, ...prev];
      });
    },
    [showToast]
  );

  const toggleCompare = useCallback(
    (productId) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) {
          showToast('Removed from comparison', 'info');
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 4) {
          showToast('You can compare up to 4 products at a time.', 'error');
          return prev;
        }
        showToast('Added to comparison');
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const toggleBundleItem = useCallback(
    (productId) => {
      setBundleIds((prev) => {
        if (prev.includes(productId)) {
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 6) {
          showToast('Maximum 6 items per custom bundle.', 'error');
          return prev;
        }
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const clearBundle = useCallback(() => setBundleIds([]), []);

  const recordProductView = useCallback((productId) => {
    if (!productId) return;
    setRecentlyViewedIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 12));
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.unit_price) * item.quantity, 0),
    [cart]
  );

  const value = {
    dataMode,
    categories,
    brands,
    products,
    banners,
    coupons,
    settings,
    lifestyles,
    loading,
    error,
    refreshStore,
    cart,
    cartCount,
    cartSubtotal,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    clearCompare,
    recentlyViewedIds,
    recordProductView,
    bundleIds,
    toggleBundleItem,
    clearBundle,
    toast,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
