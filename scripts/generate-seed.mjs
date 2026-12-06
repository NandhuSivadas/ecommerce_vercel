import fs from 'node:fs';
import path from 'node:path';
import {
  BRANDS,
  CATEGORIES,
  COUPONS,
  DEFAULT_STORE_SETTINGS,
  HOMEPAGE_BANNERS,
  PRODUCTS,
  SAMPLE_ADMIN_LOGS,
  SAMPLE_INVENTORY_TRANSACTIONS,
  SAMPLE_ORDERS,
  SAMPLE_REVIEWS,
} from '../src/data/catalog.js';

const esc = (val) => {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  return `'${String(val).replace(/'/g, "''")}'`;
};

const escArr = (arr = []) => {
  if (!arr.length) return `'{}'::text[]`;
  return `ARRAY[${arr.map(esc).join(', ')}]::text[]`;
};

const lines = [];
lines.push('-- ============================================================================');
lines.push('-- NEXORA E-Commerce Platform — Idempotent Sample Seed (supabase/seed.sql)');
lines.push('-- Safe to re-run without creating duplicate records.');
lines.push('-- ============================================================================');
lines.push('BEGIN;');
lines.push('');

// Store Settings
lines.push('-- 1. Store Settings');
lines.push(
  `INSERT INTO public.store_settings (id, store_name, announcement_text, store_email, contact_number, store_address, shipping_charge, free_shipping_threshold, low_stock_threshold, return_policy_info) VALUES (1, ${esc(DEFAULT_STORE_SETTINGS.store_name)}, ${esc(DEFAULT_STORE_SETTINGS.announcement_text)}, ${esc(DEFAULT_STORE_SETTINGS.store_email)}, ${esc(DEFAULT_STORE_SETTINGS.contact_number)}, ${esc(DEFAULT_STORE_SETTINGS.store_address)}, ${DEFAULT_STORE_SETTINGS.shipping_charge}, ${DEFAULT_STORE_SETTINGS.free_shipping_threshold}, ${DEFAULT_STORE_SETTINGS.low_stock_threshold}, ${esc(DEFAULT_STORE_SETTINGS.return_policy_info)}) ON CONFLICT (id) DO NOTHING;`
);
lines.push('');

// Categories
lines.push('-- 2. Categories (8)');
for (const c of CATEGORIES) {
  lines.push(
    `INSERT INTO public.categories (id, name, slug, description, image_url, subcategories, sort_order, is_active) VALUES (${esc(c.id)}, ${esc(c.name)}, ${esc(c.slug)}, ${esc(c.description)}, ${esc(c.image_url)}, ${escArr(c.subcategories)}, ${c.sort_order}, ${c.is_active}) ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, image_url = EXCLUDED.image_url, subcategories = EXCLUDED.subcategories, sort_order = EXCLUDED.sort_order;`
  );
}
lines.push('');

// Brands
lines.push('-- 3. Brands (24)');
for (const b of BRANDS) {
  lines.push(
    `INSERT INTO public.brands (id, name, slug, logo_url, description, country, is_active) VALUES (${esc(b.id)}, ${esc(b.name)}, ${esc(b.slug)}, ${esc(b.logo_url)}, ${esc(b.description)}, ${esc(b.country)}, true) ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, country = EXCLUDED.country;`
  );
}
lines.push('');

// Products & children
lines.push(`-- 4. Products (${PRODUCTS.length}) + Images, Variants, Specs, Passports, Price History`);
for (const p of PRODUCTS) {
  lines.push(
    `INSERT INTO public.products (id, sku, name, slug, category_id, brand_id, subcategory, short_description, description, price, original_price, discount_percentage, stock_quantity, rating, review_count, sold_count, thumbnail_url, warranty_info, return_policy, delivery_info, is_featured, is_trending, is_best_seller, is_new_arrival, is_exclusive_deal, is_active, lifestyle_tags, created_at) VALUES (${esc(p.id)}, ${esc(p.sku)}, ${esc(p.name)}, ${esc(p.slug)}, ${esc(p.category_id)}, ${esc(p.brand_id)}, ${esc(p.subcategory)}, ${esc(p.short_description)}, ${esc(p.description)}, ${p.price}, ${p.original_price}, ${p.discount_percentage}, ${p.stock_quantity}, ${p.rating}, ${p.review_count}, ${p.sold_count}, ${esc(p.thumbnail_url)}, ${esc(p.warranty_info)}, ${esc(p.return_policy)}, ${esc(p.delivery_info)}, ${p.is_featured}, ${p.is_trending}, ${p.is_best_seller}, ${p.is_new_arrival}, ${p.is_exclusive_deal}, ${p.is_active}, ${escArr(p.lifestyle_tags)}, ${esc(p.created_at)}) ON CONFLICT (sku) DO NOTHING;`
  );

  for (const img of p.images) {
    lines.push(
      `INSERT INTO public.product_images (id, product_id, image_url, alt_text, sort_order) VALUES (${esc(img.id)}, ${esc(p.id)}, ${esc(img.image_url)}, ${esc(img.alt_text)}, ${img.sort_order}) ON CONFLICT (id) DO NOTHING;`
    );
  }
  for (const v of p.variants) {
    lines.push(
      `INSERT INTO public.product_variants (id, product_id, variant_type, variant_value, price_delta, stock_quantity, sku_suffix) VALUES (${esc(v.id)}, ${esc(p.id)}, ${esc(v.variant_type)}, ${esc(v.variant_value)}, ${v.price_delta}, ${v.stock_quantity}, ${esc(v.sku_suffix)}) ON CONFLICT (id) DO NOTHING;`
    );
  }
  for (const s of p.specifications) {
    lines.push(
      `INSERT INTO public.product_specifications (id, product_id, spec_key, spec_value, sort_order) VALUES (${esc(s.id)}, ${esc(p.id)}, ${esc(s.spec_key)}, ${esc(s.spec_value)}, ${s.sort_order}) ON CONFLICT (id) DO NOTHING;`
    );
  }
  const pp = p.passport;
  lines.push(
    `INSERT INTO public.product_passports (product_id, country_of_origin, manufacturer, materials, warranty_terms, care_instructions, sustainability_info, is_demo_data) VALUES (${esc(p.id)}, ${esc(pp.country_of_origin)}, ${esc(pp.manufacturer)}, ${esc(pp.materials)}, ${esc(pp.warranty_terms)}, ${esc(pp.care_instructions)}, ${esc(pp.sustainability_info)}, true) ON CONFLICT (product_id) DO NOTHING;`
  );
  for (const ph of p.price_history) {
    lines.push(
      `INSERT INTO public.price_history (id, product_id, recorded_month, recorded_price, sort_order, is_demo_data) VALUES (${esc(ph.id)}, ${esc(p.id)}, ${esc(ph.recorded_month)}, ${ph.recorded_price}, ${ph.sort_order}, true) ON CONFLICT (id) DO NOTHING;`
    );
  }
}
lines.push('');

// Homepage Banners
lines.push('-- 5. Homepage Banners');
for (const b of HOMEPAGE_BANNERS) {
  lines.push(
    `INSERT INTO public.homepage_banners (id, title, subtitle, badge_text, cta_label, cta_link, image_url, placement, sort_order, is_active) VALUES (${esc(b.id)}, ${esc(b.title)}, ${esc(b.subtitle)}, ${esc(b.badge_text)}, ${esc(b.cta_label)}, ${esc(b.cta_link)}, ${esc(b.image_url)}, ${esc(b.placement)}, ${b.sort_order}, ${b.is_active}) ON CONFLICT (id) DO NOTHING;`
  );
}
lines.push('');

// Coupons
lines.push('-- 6. Coupons');
for (const c of COUPONS) {
  lines.push(
    `INSERT INTO public.coupons (id, code, description, discount_type, discount_value, max_discount, min_order_value, expires_at, is_active) VALUES (${esc(c.id)}, ${esc(c.code)}, ${esc(c.description)}, ${esc(c.discount_type)}, ${c.discount_value}, ${c.max_discount}, ${c.min_order_value}, ${esc(c.expires_at)}, ${c.is_active}) ON CONFLICT (code) DO NOTHING;`
  );
}
lines.push('');

// Reviews
lines.push('-- 7. Sample Reviews');
for (const r of SAMPLE_REVIEWS) {
  lines.push(
    `INSERT INTO public.reviews (id, product_id, reviewer_name, reviewer_city, rating, title, comment, status, created_at) VALUES (${esc(r.id)}, ${esc(r.product_id)}, ${esc(r.reviewer_name)}, ${esc(r.reviewer_city)}, ${r.rating}, ${esc(r.title)}, ${esc(r.comment)}, ${esc(r.status)}, ${esc(r.created_at)}) ON CONFLICT (id) DO NOTHING;`
  );
}
lines.push('');

// Orders & Order Items
lines.push('-- 8. Sample Orders & Order Items');
for (const o of SAMPLE_ORDERS) {
  lines.push(
    `INSERT INTO public.orders (id, order_number, customer_name, customer_email, customer_phone, shipping_address, city, state, pin_code, payment_method, payment_status, status, coupon_code, subtotal, discount_amount, shipping_amount, total_amount, created_at) VALUES (${esc(o.id)}, ${esc(o.order_number)}, ${esc(o.customer_name)}, ${esc(o.customer_email)}, ${esc(o.customer_phone)}, ${esc(o.shipping_address)}, ${esc(o.city)}, ${esc(o.state)}, ${esc(o.pin_code)}, ${esc(o.payment_method)}, ${esc(o.payment_status)}, ${esc(o.status)}, ${esc(o.coupon_code)}, ${o.subtotal}, ${o.discount_amount}, ${o.shipping_amount}, ${o.total_amount}, ${esc(o.created_at)}) ON CONFLICT (order_number) DO NOTHING;`
  );
  for (const oi of o.items) {
    lines.push(
      `INSERT INTO public.order_items (id, order_id, product_id, product_name, brand_name, category_name, sku, thumbnail_url, variant_label, unit_price, quantity, line_total) VALUES (${esc(oi.id)}, ${esc(o.id)}, ${esc(oi.product_id)}, ${esc(oi.product_name)}, ${esc(oi.brand_name)}, ${esc(oi.category_name)}, ${esc(oi.sku)}, ${esc(oi.thumbnail_url)}, ${esc(oi.variant_label)}, ${oi.unit_price}, ${oi.quantity}, ${oi.line_total}) ON CONFLICT (id) DO NOTHING;`
    );
  }
}
lines.push('');

// Inventory Transactions & Admin Logs
lines.push('-- 9. Inventory Transactions & Admin Logs');
for (const tx of SAMPLE_INVENTORY_TRANSACTIONS) {
  lines.push(
    `INSERT INTO public.inventory_transactions (id, product_id, product_name, sku, change_amount, previous_stock, new_stock, reason, notes, created_at) VALUES (${esc(tx.id)}, ${esc(tx.product_id)}, ${esc(tx.product_name)}, ${esc(tx.sku)}, ${tx.change_amount}, ${tx.previous_stock}, ${tx.new_stock}, ${esc(tx.reason)}, ${esc(tx.notes)}, ${esc(tx.created_at)}) ON CONFLICT (id) DO NOTHING;`
  );
}
for (const log of SAMPLE_ADMIN_LOGS) {
  lines.push(
    `INSERT INTO public.admin_activity_logs (id, admin_email, action, entity_type, entity_name, details, created_at) VALUES (${esc(log.id)}, ${esc(log.admin_email)}, ${esc(log.action)}, ${esc(log.entity_type)}, ${esc(log.entity_name)}, ${esc(log.details)}, ${esc(log.created_at)}) ON CONFLICT (id) DO NOTHING;`
  );
}

lines.push('');
lines.push('COMMIT;');

const outPath = path.resolve('supabase/seed.sql');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Generated ${outPath} with ${PRODUCTS.length} products, ${CATEGORIES.length} categories, ${BRANDS.length} brands, ${SAMPLE_ORDERS.length} orders.`);
