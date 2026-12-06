import {
  BRANDS,
  CATEGORIES,
  COUPONS,
  DEFAULT_STORE_SETTINGS,
  HOMEPAGE_BANNERS,
  LIFESTYLE_COLLECTIONS,
  PRODUCTS,
  SAMPLE_ORDERS,
  SAMPLE_REVIEWS,
} from '../data/catalog.js';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';

const DEMO_ORDERS_KEY = 'nexora_demo_orders_v1';
const DEMO_REVIEWS_KEY = 'nexora_demo_reviews_v1';

function readDemoOrders() {
  try {
    const raw = localStorage.getItem(DEMO_ORDERS_KEY);
    return raw ? JSON.parse(raw) : SAMPLE_ORDERS;
  } catch {
    return SAMPLE_ORDERS;
  }
}

function readDemoReviews() {
  try {
    const raw = localStorage.getItem(DEMO_REVIEWS_KEY);
    return raw ? JSON.parse(raw) : SAMPLE_REVIEWS;
  } catch {
    return SAMPLE_REVIEWS;
  }
}

function normalizeProductRow(row) {
  return {
    ...row,
    price: Number(row.price),
    original_price: Number(row.original_price),
    rating: Number(row.rating || 4.5),
    images: (row.product_images || row.images || []).sort((a, b) => a.sort_order - b.sort_order),
    variants: row.product_variants || row.variants || [],
    specifications: (row.product_specifications || row.specifications || []).sort(
      (a, b) => a.sort_order - b.sort_order
    ),
    passport: Array.isArray(row.product_passports)
      ? row.product_passports[0] || null
      : row.product_passports || row.passport || null,
    price_history: (row.price_history || []).sort((a, b) => a.sort_order - b.sort_order),
    category: row.categories || row.category || null,
    brand: row.brands || row.brand || null,
  };
}

export async function fetchStoreBootstrap() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      mode: 'demo',
      categories: CATEGORIES.filter((c) => c.is_active),
      brands: BRANDS.filter((b) => b.is_active !== false),
      products: PRODUCTS.filter((p) => p.is_active),
      banners: HOMEPAGE_BANNERS.filter((b) => b.is_active),
      coupons: COUPONS.filter((c) => c.is_active),
      settings: DEFAULT_STORE_SETTINGS,
      lifestyles: LIFESTYLE_COLLECTIONS,
    };
  }

  const [catRes, brandRes, prodRes, bannerRes, couponRes, settingsRes] = await Promise.all([
    supabase.from('categories').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
    supabase.from('brands').select('*').eq('is_active', true).order('name', { ascending: true }),
    supabase
      .from('products')
      .select(
        '*, categories(*), brands(*), product_images(*), product_variants(*), product_specifications(*), product_passports(*), price_history(*)'
      )
      .eq('is_active', true)
      .order('created_at', { ascending: false }),
    supabase.from('homepage_banners').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
    supabase.from('coupons').select('*').eq('is_active', true).order('min_order_value', { ascending: true }),
    supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
  ]);

  const firstErr =
    catRes.error || brandRes.error || prodRes.error || bannerRes.error || couponRes.error || settingsRes.error;
  if (firstErr) {
    throw new Error(firstErr.message);
  }

  return {
    mode: 'supabase',
    categories: catRes.data || [],
    brands: brandRes.data || [],
    products: (prodRes.data || []).map(normalizeProductRow),
    banners: bannerRes.data || [],
    coupons: couponRes.data || [],
    settings: settingsRes.data || DEFAULT_STORE_SETTINGS,
    lifestyles: LIFESTYLE_COLLECTIONS,
  };
}

export async function fetchProductReviews(productId) {
  if (!isSupabaseConfigured || !supabase) {
    return readDemoReviews().filter((r) => r.product_id === productId && r.status === 'approved');
  }
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('product_id', productId)
    .eq('status', 'approved')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function submitGuestReview({ productId, reviewerName, reviewerCity, rating, title, comment }) {
  if (!isSupabaseConfigured || !supabase) {
    const existing = readDemoReviews();
    const newReview = {
      id: `demo-rev-${Date.now()}`,
      product_id: productId,
      reviewer_name: reviewerName.trim(),
      reviewer_city: (reviewerCity || 'Bengaluru').trim(),
      rating: Number(rating),
      title: title.trim(),
      comment: comment.trim(),
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    localStorage.setItem(DEMO_REVIEWS_KEY, JSON.stringify([newReview, ...existing]));
    return {
      review: newReview,
      message: 'Review submitted! It will appear publicly once approved by the NEXORA team.',
    };
  }

  const { error } = await supabase.from('reviews').insert({
    product_id: productId,
    reviewer_name: reviewerName.trim(),
    reviewer_city: (reviewerCity || 'Bengaluru').trim(),
    rating: Number(rating),
    title: title.trim(),
    comment: comment.trim(),
    status: 'pending',
  });
  if (error) throw new Error(error.message);
  return {
    message: 'Review submitted! It will appear publicly once approved by the NEXORA team.',
  };
}

export async function validateCouponCode(code, subtotal) {
  const trimmed = String(code || '').trim().toUpperCase();
  if (!trimmed) {
    return { valid: false, message: 'Please enter a coupon code.' };
  }

  if (!isSupabaseConfigured || !supabase) {
    const coupon = COUPONS.find((c) => c.code.toUpperCase() === trimmed);
    if (!coupon || !coupon.is_active) {
      return { valid: false, message: 'Invalid or inactive coupon code.' };
    }
    if (coupon.expires_at && new Date(coupon.expires_at) <= new Date()) {
      return { valid: false, message: 'This coupon has expired.' };
    }
    if (subtotal < coupon.min_order_value) {
      return {
        valid: false,
        message: `Minimum order value of ₹${coupon.min_order_value.toLocaleString('en-IN')} required.`,
      };
    }
    let discountAmount =
      coupon.discount_type === 'percentage'
        ? Math.round((subtotal * coupon.discount_value) / 100)
        : Math.min(coupon.discount_value, subtotal);
    if (coupon.max_discount) {
      discountAmount = Math.min(discountAmount, coupon.max_discount);
    }
    return {
      valid: true,
      code: coupon.code,
      description: coupon.description,
      discount_amount: discountAmount,
      message: `Coupon ${coupon.code} applied! You save ₹${discountAmount.toLocaleString('en-IN')}.`,
    };
  }

  const { data, error } = await supabase.rpc('validate_coupon', {
    p_code: trimmed,
    p_subtotal: Number(subtotal),
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function placeGuestOrder({
  customerName,
  customerEmail,
  customerPhone,
  shippingAddress,
  city,
  state,
  pinCode,
  paymentMethod,
  couponCode,
  items,
  catalogProducts,
  settings,
}) {
  if (!isSupabaseConfigured || !supabase) {
    // Recompute totals from canonical catalog prices (never trust cart line prices)
    let subtotal = 0;
    const orderItems = items.map((item) => {
      const prod = catalogProducts.find((p) => p.id === item.product_id);
      if (!prod) throw new Error('One or more items in your cart are unavailable.');
      if (prod.stock_quantity < item.quantity) {
        throw new Error(`Insufficient stock for "${prod.name}".`);
      }
      const variant = (prod.variants || []).find((v) => v.id === item.variant_id);
      const unitPrice = Math.max(0, Number(prod.price) + Number(variant?.price_delta || 0));
      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;
      return {
        id: `oi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        product_id: prod.id,
        product_name: prod.name,
        brand_name: prod.brand?.name || '',
        category_name: prod.category?.name || '',
        sku: prod.sku,
        thumbnail_url: prod.thumbnail_url,
        variant_label: variant ? `${variant.variant_type}: ${variant.variant_value}` : '',
        unit_price: unitPrice,
        quantity: item.quantity,
        line_total: lineTotal,
      };
    });

    let discountAmount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const couponRes = await validateCouponCode(couponCode, subtotal);
      if (couponRes.valid) {
        discountAmount = couponRes.discount_amount;
        appliedCoupon = couponRes.code;
      }
    }

    const freeThresh = Number(settings?.free_shipping_threshold ?? 1499);
    const shipFee = Number(settings?.shipping_charge ?? 79);
    const shippingAmount = subtotal - discountAmount >= freeThresh ? 0 : shipFee;
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingAmount);

    const now = new Date();
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
    const orderNumber = `NXR-${ymd}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const orderRecord = {
      id: `ord-${Date.now()}`,
      order_number: orderNumber,
      customer_name: customerName.trim(),
      customer_email: customerEmail.trim(),
      customer_phone: customerPhone.trim(),
      shipping_address: shippingAddress.trim(),
      city: city.trim(),
      state,
      pin_code: pinCode.trim(),
      payment_method: paymentMethod,
      payment_status: paymentMethod === 'Cash on Delivery' ? 'COD Pending' : 'Paid (Demo)',
      status: 'Pending',
      coupon_code: appliedCoupon,
      subtotal,
      discount_amount: discountAmount,
      shipping_amount: shippingAmount,
      total_amount: totalAmount,
      created_at: now.toISOString(),
      items: orderItems,
    };

    const existing = readDemoOrders();
    localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify([orderRecord, ...existing]));
    return orderRecord;
  }

  const rpcItems = items.map((item) => ({
    product_id: item.product_id,
    quantity: item.quantity,
    variant_id: item.variant_id || null,
  }));

  const { data, error } = await supabase.rpc('create_guest_order', {
    p_customer_name: customerName,
    p_customer_email: customerEmail,
    p_customer_phone: customerPhone,
    p_shipping_address: shippingAddress,
    p_city: city,
    p_state: state,
    p_pin_code: pinCode,
    p_payment_method: paymentMethod,
    p_coupon_code: couponCode || null,
    p_items: rpcItems,
  });

  if (error) {
    throw new Error(error.message || 'Unable to place order.');
  }
  return data;
}
