import { isSupabaseConfigured, supabase, uploadMediaFile } from '../lib/supabase.js';
import { slugify } from '../utils/formatters.js';

function ensureSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }
}

async function logAdminAction(action, entityType, entityName, details = '') {
  if (!supabase) return;
  const { data: userData } = await supabase.auth.getUser();
  await supabase.from('admin_activity_logs').insert({
    admin_email: userData?.user?.email || 'admin',
    action,
    entity_type: entityType,
    entity_name: entityName,
    details,
  });
}

export async function fetchAdminDashboardData() {
  ensureSupabase();
  const [
    catRes,
    brandRes,
    prodRes,
    orderRes,
    couponRes,
    bannerRes,
    reviewRes,
    txRes,
    settingsRes,
    logsRes,
  ] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
    supabase.from('brands').select('*').order('name', { ascending: true }),
    supabase
      .from('products')
      .select(
        '*, categories(id, name, slug), brands(id, name, slug), product_images(*), product_variants(*), product_specifications(*), product_passports(*)'
      )
      .order('created_at', { ascending: false }),
    supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }),
    supabase.from('coupons').select('*').order('created_at', { ascending: false }),
    supabase.from('homepage_banners').select('*').order('sort_order', { ascending: true }),
    supabase.from('reviews').select('*, products(name)').order('created_at', { ascending: false }),
    supabase.from('inventory_transactions').select('*').order('created_at', { ascending: false }).limit(80),
    supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('admin_activity_logs').select('*').order('created_at', { ascending: false }).limit(20),
  ]);

  const err =
    catRes.error ||
    brandRes.error ||
    prodRes.error ||
    orderRes.error ||
    couponRes.error ||
    bannerRes.error ||
    reviewRes.error ||
    txRes.error ||
    settingsRes.error ||
    logsRes.error;
  if (err) throw new Error(err.message);

  return {
    categories: catRes.data || [],
    brands: brandRes.data || [],
    products: (prodRes.data || []).map((row) => ({
      ...row,
      price: Number(row.price),
      original_price: Number(row.original_price),
      rating: Number(row.rating || 4.5),
      category: row.categories || null,
      brand: row.brands || null,
      images: (row.product_images || []).sort((a, b) => a.sort_order - b.sort_order),
      variants: row.product_variants || [],
      specifications: (row.product_specifications || []).sort((a, b) => a.sort_order - b.sort_order),
      passport: Array.isArray(row.product_passports) ? row.product_passports[0] || null : row.product_passports || null,
    })),
    orders: (orderRes.data || []).map((o) => ({
      ...o,
      subtotal: Number(o.subtotal),
      discount_amount: Number(o.discount_amount),
      shipping_amount: Number(o.shipping_amount),
      total_amount: Number(o.total_amount),
      items: o.order_items || [],
    })),
    coupons: couponRes.data || [],
    banners: bannerRes.data || [],
    reviews: (reviewRes.data || []).map((r) => ({ ...r, product_name: r.products?.name || 'Product' })),
    inventoryTransactions: txRes.data || [],
    settings: settingsRes.data,
    activityLogs: logsRes.data || [],
  };
}

// ---------------- Products CRUD ----------------
export async function saveAdminProduct(payload, existingId = null) {
  ensureSupabase();
  const price = Number(payload.price);
  const originalPrice = Math.max(price, Number(payload.original_price || price));
  const discountPercentage =
    originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  const productRecord = {
    sku: payload.sku.trim().toUpperCase(),
    name: payload.name.trim(),
    slug: payload.slug ? slugify(payload.slug) : `${slugify(payload.name)}-${slugify(payload.sku)}`,
    category_id: payload.category_id || null,
    brand_id: payload.brand_id || null,
    subcategory: payload.subcategory || '',
    short_description: payload.short_description || '',
    description: payload.description || '',
    price,
    original_price: originalPrice,
    discount_percentage: discountPercentage,
    stock_quantity: Math.max(0, parseInt(payload.stock_quantity, 10) || 0),
    thumbnail_url: payload.thumbnail_url.trim(),
    warranty_info: payload.warranty_info || '1 Year Manufacturer Warranty',
    return_policy: payload.return_policy || '7 Days Easy Replacement & Return',
    delivery_info: payload.delivery_info || 'Free delivery in 2-4 business days across India',
    is_featured: Boolean(payload.is_featured),
    is_trending: Boolean(payload.is_trending),
    is_best_seller: Boolean(payload.is_best_seller),
    is_new_arrival: Boolean(payload.is_new_arrival),
    is_exclusive_deal: Boolean(payload.is_exclusive_deal),
    is_active: payload.is_active !== false,
    lifestyle_tags: payload.lifestyle_tags || [],
  };

  let productId = existingId;
  if (existingId) {
    const { error } = await supabase.from('products').update(productRecord).eq('id', existingId);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase.from('products').insert(productRecord).select('id').single();
    if (error) throw new Error(error.message);
    productId = data.id;
  }

  // Sync gallery images
  const galleryUrls = [payload.thumbnail_url.trim(), ...(payload.extra_images || [])].filter(Boolean);
  await supabase.from('product_images').delete().eq('product_id', productId);
  if (galleryUrls.length) {
    await supabase.from('product_images').insert(
      galleryUrls.map((url, idx) => ({
        product_id: productId,
        image_url: url,
        alt_text: `${productRecord.name} image ${idx + 1}`,
        sort_order: idx + 1,
      }))
    );
  }

  // Sync specifications
  const specs = (payload.specifications || []).filter((s) => s.spec_key?.trim() && s.spec_value?.trim());
  await supabase.from('product_specifications').delete().eq('product_id', productId);
  if (specs.length) {
    await supabase.from('product_specifications').insert(
      specs.map((s, idx) => ({
        product_id: productId,
        spec_key: s.spec_key.trim(),
        spec_value: s.spec_value.trim(),
        sort_order: idx + 1,
      }))
    );
  }

  // Sync variants
  const variants = (payload.variants || []).filter((v) => v.variant_type?.trim() && v.variant_value?.trim());
  await supabase.from('product_variants').delete().eq('product_id', productId);
  if (variants.length) {
    await supabase.from('product_variants').insert(
      variants.map((v, idx) => ({
        product_id: productId,
        variant_type: v.variant_type.trim(),
        variant_value: v.variant_value.trim(),
        price_delta: Number(v.price_delta || 0),
        stock_quantity: Math.max(0, parseInt(v.stock_quantity ?? productRecord.stock_quantity, 10) || 0),
        sku_suffix: `V${idx + 1}`,
      }))
    );
  }

  // Upsert Product Passport
  if (payload.passport) {
    await supabase.from('product_passports').upsert({
      product_id: productId,
      country_of_origin: payload.passport.country_of_origin || 'India',
      manufacturer: payload.passport.manufacturer || 'Authorized Brand Manufacturer',
      materials: payload.passport.materials || 'Standard Grade-A Materials',
      warranty_terms: payload.passport.warranty_terms || productRecord.warranty_info,
      care_instructions: payload.passport.care_instructions || 'Clean with a soft dry cloth.',
      sustainability_info: payload.passport.sustainability_info || 'Recyclable packaging',
      is_demo_data: true,
    });
  }

  await logAdminAction(existingId ? 'Updated Product' : 'Created Product', 'Product', productRecord.name, productRecord.sku);
  return productId;
}

export async function toggleProductFlag(productId, patch, productName) {
  ensureSupabase();
  const { error } = await supabase.from('products').update(patch).eq('id', productId);
  if (error) throw new Error(error.message);
  await logAdminAction('Updated Product Flags', 'Product', productName, JSON.stringify(patch));
}

export async function deleteAdminProduct(productId, productName) {
  ensureSupabase();
  const { error } = await supabase.from('products').delete().eq('id', productId);
  if (error) throw new Error(error.message);
  await logAdminAction('Deleted Product', 'Product', productName);
}

// ---------------- Categories CRUD ----------------
export async function saveAdminCategory(payload, existingId = null) {
  ensureSupabase();
  const record = {
    name: payload.name.trim(),
    slug: slugify(payload.slug || payload.name),
    description: payload.description || '',
    image_url: payload.image_url || '',
    subcategories: Array.isArray(payload.subcategories)
      ? payload.subcategories
      : String(payload.subcategories || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
    sort_order: Number(payload.sort_order || 0),
    is_active: payload.is_active !== false,
  };
  if (existingId) {
    const { error } = await supabase.from('categories').update(record).eq('id', existingId);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('categories').insert(record);
    if (error) throw new Error(error.message);
  }
  await logAdminAction(existingId ? 'Updated Category' : 'Created Category', 'Category', record.name);
}

export async function deleteAdminCategory(id, name) {
  ensureSupabase();
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
  await logAdminAction('Deleted Category', 'Category', name);
}

// ---------------- Brands CRUD ----------------
export async function saveAdminBrand(payload, existingId = null) {
  ensureSupabase();
  const record = {
    name: payload.name.trim(),
    slug: slugify(payload.slug || payload.name),
    logo_url: payload.logo_url || '',
    description: payload.description || '',
    country: payload.country || 'India',
    is_active: payload.is_active !== false,
  };
  if (existingId) {
    const { error } = await supabase.from('brands').update(record).eq('id', existingId);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('brands').insert(record);
    if (error) throw new Error(error.message);
  }
  await logAdminAction(existingId ? 'Updated Brand' : 'Created Brand', 'Brand', record.name);
}

export async function deleteAdminBrand(id, name) {
  ensureSupabase();
  const { error } = await supabase.from('brands').delete().eq('id', id);
  if (error) throw new Error(error.message);
  await logAdminAction('Deleted Brand', 'Brand', name);
}

// ---------------- Inventory ----------------
export async function adjustInventoryStock(productId, newStock, reason, notes) {
  ensureSupabase();
  const { data, error } = await supabase.rpc('admin_adjust_stock', {
    p_product_id: productId,
    p_new_stock: parseInt(newStock, 10),
    p_reason: reason || 'manual_adjustment',
    p_notes: notes || '',
  });
  if (error) throw new Error(error.message);
  return data;
}

// ---------------- Orders ----------------
export async function updateOrderStatus(orderId, status, orderNumber) {
  ensureSupabase();
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
  if (error) throw new Error(error.message);
  await logAdminAction('Updated Order Status', 'Order', orderNumber, `Status set to ${status}`);
}

// ---------------- Coupons ----------------
export async function saveAdminCoupon(payload, existingId = null) {
  ensureSupabase();
  const record = {
    code: payload.code.trim().toUpperCase(),
    description: payload.description || '',
    discount_type: payload.discount_type,
    discount_value: Number(payload.discount_value),
    max_discount: payload.max_discount ? Number(payload.max_discount) : null,
    min_order_value: Number(payload.min_order_value || 0),
    expires_at: payload.expires_at ? new Date(payload.expires_at).toISOString() : null,
    is_active: payload.is_active !== false,
  };
  if (existingId) {
    const { error } = await supabase.from('coupons').update(record).eq('id', existingId);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('coupons').insert(record);
    if (error) throw new Error(error.message);
  }
  await logAdminAction(existingId ? 'Updated Coupon' : 'Created Coupon', 'Coupon', record.code);
}

export async function deleteAdminCoupon(id, code) {
  ensureSupabase();
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) throw new Error(error.message);
  await logAdminAction('Deleted Coupon', 'Coupon', code);
}

// ---------------- Banners ----------------
export async function saveAdminBanner(payload, existingId = null) {
  ensureSupabase();
  const record = {
    title: payload.title.trim(),
    subtitle: payload.subtitle || '',
    badge_text: payload.badge_text || '',
    cta_label: payload.cta_label || 'Explore Now',
    cta_link: payload.cta_link || '/products',
    image_url: payload.image_url.trim(),
    placement: payload.placement || 'hero',
    sort_order: Number(payload.sort_order || 0),
    is_active: payload.is_active !== false,
  };
  if (existingId) {
    const { error } = await supabase.from('homepage_banners').update(record).eq('id', existingId);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('homepage_banners').insert(record);
    if (error) throw new Error(error.message);
  }
  await logAdminAction(existingId ? 'Updated Banner' : 'Created Banner', 'Banner', record.title);
}

export async function deleteAdminBanner(id, title) {
  ensureSupabase();
  const { error } = await supabase.from('homepage_banners').delete().eq('id', id);
  if (error) throw new Error(error.message);
  await logAdminAction('Deleted Banner', 'Banner', title);
}

// ---------------- Reviews ----------------
export async function updateReviewStatus(id, status, reviewerName) {
  ensureSupabase();
  const { error } = await supabase.from('reviews').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
  await logAdminAction(`Review ${status}`, 'Review', reviewerName);
}

export async function deleteReview(id, reviewerName) {
  ensureSupabase();
  const { error } = await supabase.from('reviews').delete().eq('id', id);
  if (error) throw new Error(error.message);
  await logAdminAction('Deleted Review', 'Review', reviewerName);
}

// ---------------- Store Settings ----------------
export async function saveStoreSettings(payload) {
  ensureSupabase();
  const record = {
    id: 1,
    store_name: payload.store_name.trim(),
    announcement_text: payload.announcement_text.trim(),
    store_email: payload.store_email.trim(),
    contact_number: payload.contact_number.trim(),
    store_address: payload.store_address.trim(),
    shipping_charge: Number(payload.shipping_charge || 0),
    free_shipping_threshold: Number(payload.free_shipping_threshold || 0),
    low_stock_threshold: Math.max(1, parseInt(payload.low_stock_threshold, 10) || 8),
    return_policy_info: payload.return_policy_info.trim(),
  };
  const { error } = await supabase.from('store_settings').upsert(record);
  if (error) throw new Error(error.message);
  await logAdminAction('Updated Store Settings', 'Settings', record.store_name);
}

export { uploadMediaFile };
