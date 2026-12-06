import {
  BRANDS,
  CATEGORIES,
  COUPONS,
  DEFAULT_STORE_SETTINGS,
  HOMEPAGE_BANNERS,
  LIFESTYLE_COLLECTIONS,
  makeUUID,
} from './categoriesAndBrands.js';
import { PRODUCTS_PART_1 } from './productsPart1.js';
import { PRODUCTS_PART_2 } from './productsPart2.js';

const categoryBySlug = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]));
const brandBySlug = Object.fromEntries(BRANDS.map((b) => [b.slug, b]));

const MONTHS = ['Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026'];

function buildPriceHistory(productId, price, originalPrice, idx) {
  const spread = Math.max(price * 0.08, originalPrice - price);
  const factors = [0.95, 0.72, 0.85, 0.45, 0.25, 0];
  return MONTHS.map((month, mIdx) => {
    const wobble = ((idx + mIdx) % 3 === 0 ? 1 : -0.5) * (price * 0.015);
    const val =
      mIdx === MONTHS.length - 1
        ? price
        : Math.round((price + spread * factors[mIdx] + wobble) / 10) * 10;
    return {
      id: makeUUID('60000000', idx * 10 + mIdx + 1),
      product_id: productId,
      recorded_month: month,
      recorded_price: Math.max(Math.round(price * 0.82), val),
      sort_order: mIdx + 1,
      is_demo_data: true,
    };
  });
}

function buildProductSlug(name, sku) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base}-${sku.toLowerCase()}`;
}

const RAW_PRODUCTS = [...PRODUCTS_PART_1, ...PRODUCTS_PART_2];

export const PRODUCTS = RAW_PRODUCTS.map((item) => {
  const id = makeUUID('50000000', item.idx);
  const category = categoryBySlug[item.categorySlug];
  const brand = brandBySlug[item.brandSlug];
  const discountPercentage =
    item.original_price > item.price
      ? Math.round(((item.original_price - item.price) / item.original_price) * 100)
      : 0;

  const warrantyInfo =
    item.categorySlug === 'electronics' || item.categorySlug === 'gaming'
      ? '1 Year Comprehensive Brand Warranty + On-Site Support'
      : item.categorySlug === 'home-kitchen'
      ? '2 Year Brand Warranty on Motor & Structural Components'
      : item.categorySlug === 'fashion' || item.categorySlug === 'lifestyle-travel'
      ? '6 Months Craftsmanship & Stitching Warranty'
      : 'Quality & Authenticity Guaranteed by NEXORA';

  const gallery = [
    {
      id: makeUUID('51000000', item.idx * 10 + 1),
      product_id: id,
      image_url: item.thumbnail_url,
      alt_text: `${item.name} primary view`,
      sort_order: 1,
    },
    {
      id: makeUUID('51000000', item.idx * 10 + 2),
      product_id: id,
      image_url: category.image_url,
      alt_text: `${item.name} lifestyle context`,
      sort_order: 2,
    },
  ];

  const variants = (item.variants || []).map((v, vIdx) => ({
    id: makeUUID('52000000', item.idx * 10 + vIdx + 1),
    product_id: id,
    variant_type: v.variant_type,
    variant_value: v.variant_value,
    price_delta: v.price_delta || 0,
    stock_quantity: Math.max(0, item.stock_quantity),
    sku_suffix: `V${vIdx + 1}`,
  }));

  const specifications = (item.specs || []).map(([spec_key, spec_value], sIdx) => ({
    id: makeUUID('53000000', item.idx * 10 + sIdx + 1),
    product_id: id,
    spec_key,
    spec_value,
    sort_order: sIdx + 1,
  }));

  const passport = {
    product_id: id,
    country_of_origin: item.origin || 'India',
    manufacturer: `${brand.name} (${brand.country})`,
    materials: item.materials || 'Responsible Grade-A Materials',
    warranty_terms: warrantyInfo,
    care_instructions:
      item.categorySlug === 'electronics' || item.categorySlug === 'gaming'
        ? 'Keep dry, clean ports gently with a soft brush, and use BIS-certified surge protection.'
        : item.categorySlug === 'fashion'
        ? 'Store in a cool dry wardrobe away from direct harsh sunlight; follow garment tag care.'
        : 'Wipe gently with a damp microfiber cloth; avoid abrasive chemicals.',
    sustainability_info:
      'Shipped in plastic-free FSC-certified kraft packaging with carbon-offset regional fulfillment (Demo Passport).',
    is_demo_data: true,
  };

  return {
    id,
    sku: item.sku,
    name: item.name,
    slug: buildProductSlug(item.name, item.sku),
    category_id: category.id,
    brand_id: brand.id,
    category,
    brand,
    subcategory: item.subcategory,
    short_description: item.short_description,
    description: item.description,
    price: item.price,
    original_price: item.original_price,
    discount_percentage: discountPercentage,
    stock_quantity: item.stock_quantity,
    rating: item.rating,
    review_count: item.review_count,
    sold_count: item.sold_count,
    thumbnail_url: item.thumbnail_url,
    warranty_info: warrantyInfo,
    return_policy: '7 Days Easy Replacement & Return',
    delivery_info: 'Free delivery across India in 2–4 business days',
    is_featured: item.is_featured,
    is_trending: item.is_trending,
    is_best_seller: item.is_best_seller,
    is_new_arrival: item.is_new_arrival,
    is_exclusive_deal: item.is_exclusive_deal,
    is_active: true,
    lifestyle_tags: item.lifestyle_tags || [],
    created_at: new Date(Date.UTC(2026, 10, 1 + (item.idx % 28))).toISOString(),
    images: gallery,
    variants,
    specifications,
    passport,
    price_history: buildPriceHistory(id, item.price, item.original_price, item.idx),
  };
});

const SAMPLE_REVIEWERS = [
  { name: 'Aarav Mehta', city: 'Bengaluru', rating: 5, title: 'Exceeds expectations on build quality', comment: 'Delivered in 2 days to Indiranagar. Packaging was completely plastic-free and the finish feels genuinely flagship.' },
  { name: 'Priya Nair', city: 'Mumbai', rating: 5, title: 'Worth every rupee', comment: 'Used the NEXORA10 coupon and compared specs side-by-side before buying. Spot-on accuracy and zero compromises.' },
  { name: 'Rohan Deshmukh', city: 'Pune', rating: 4, title: 'Solid everyday performer', comment: 'Works seamlessly right out of the box. Would love an extra color option, otherwise top notch.' },
  { name: 'Ananya Sharma', city: 'Delhi NCR', rating: 5, title: 'Clean design & thoughtful details', comment: 'Bought this as part of my Work From Home bundle. The Product Passport details gave me a lot of confidence.' },
  { name: 'Karthik Iyer', city: 'Chennai', rating: 4, title: 'Reliable delivery and great value', comment: 'Good value at the discounted price. Customer care info and warranty details are clearly laid out.' },
];

export const SAMPLE_REVIEWS = PRODUCTS.slice(0, 28).flatMap((product, pIdx) => {
  const rev1 = SAMPLE_REVIEWERS[pIdx % SAMPLE_REVIEWERS.length];
  const rev2 = SAMPLE_REVIEWERS[(pIdx + 2) % SAMPLE_REVIEWERS.length];
  return [
    {
      id: makeUUID('70000000', pIdx * 2 + 1),
      product_id: product.id,
      product_name: product.name,
      reviewer_name: rev1.name,
      reviewer_city: rev1.city,
      rating: rev1.rating,
      title: rev1.title,
      comment: rev1.comment,
      status: 'approved',
      created_at: new Date(Date.UTC(2026, 10, 10 + (pIdx % 18))).toISOString(),
    },
    {
      id: makeUUID('70000000', pIdx * 2 + 2),
      product_id: product.id,
      product_name: product.name,
      reviewer_name: rev2.name,
      reviewer_city: rev2.city,
      rating: rev2.rating,
      title: rev2.title,
      comment: rev2.comment,
      status: pIdx % 7 === 0 ? 'pending' : 'approved',
      created_at: new Date(Date.UTC(2026, 10, 15 + (pIdx % 14))).toISOString(),
    },
  ];
});

// 12 realistic sample orders spanning multiple statuses & dates for Recharts analytics
const ORDER_BLUEPRINTS = [
  { num: 'NXR-20261124-A104F2', name: 'Siddharth Rao', email: 'siddharth.rao@example.in', phone: '+91 9845011223', city: 'Bengaluru', state: 'Karnataka', pin: '560038', status: 'Delivered', pay: 'UPI', daysAgo: 12, items: [[0, 1], [9, 1]] },
  { num: 'NXR-20261126-B209C8', name: 'Meera Krishnan', email: 'meera.k@example.in', phone: '+91 9820455612', city: 'Mumbai', state: 'Maharashtra', pin: '400050', status: 'Delivered', pay: 'Credit / Debit Card', daysAgo: 10, items: [[22, 1], [28, 1]] },
  { num: 'NXR-20261128-C312E1', name: 'Vikramaditya Singh', email: 'vikram.s@example.in', phone: '+91 9811223344', city: 'New Delhi', state: 'Delhi', pin: '110016', status: 'Shipped', pay: 'UPI', daysAgo: 8, items: [[49, 1], [52, 1]] },
  { num: 'NXR-20261129-D418A9', name: 'Divya Menon', email: 'divya.menon@example.in', phone: '+91 9895123456', city: 'Kochi', state: 'Kerala', pin: '682016', status: 'Delivered', pay: 'Net Banking', daysAgo: 7, items: [[14, 1], [32, 2]] },
  { num: 'NXR-20261201-E522B4', name: 'Arjun Kulkarni', email: 'arjun.k@example.in', phone: '+91 9765432109', city: 'Pune', state: 'Maharashtra', pin: '411004', status: 'Processing', pay: 'UPI', daysAgo: 5, items: [[2, 1], [5, 1]] },
  { num: 'NXR-20261202-F630D7', name: 'Neha Agarwal', email: 'neha.agarwal@example.in', phone: '+91 9830112299', city: 'Kolkata', state: 'West Bengal', pin: '700019', status: 'Confirmed', pay: 'Credit / Debit Card', daysAgo: 4, items: [[24, 1], [31, 1]] },
  { num: 'NXR-20261203-G741E3', name: 'Kabir Malhotra', email: 'kabir.m@example.in', phone: '+91 9815099887', city: 'Chandigarh', state: 'Chandigarh', pin: '160017', status: 'Pending', pay: 'Cash on Delivery', daysAgo: 3, items: [[40, 1], [43, 2]] },
  { num: 'NXR-20261204-H855C6', name: 'Ishita Banerjee', email: 'ishita.b@example.in', phone: '+91 9903445566', city: 'Hyderabad', state: 'Telangana', pin: '500081', status: 'Shipped', pay: 'UPI', daysAgo: 2, items: [[64, 1], [66, 1], [70, 1]] },
  { num: 'NXR-20261205-J962F1', name: 'Pranav Joshi', email: 'pranav.j@example.in', phone: '+91 9825077665', city: 'Ahmedabad', state: 'Gujarat', pin: '380015', status: 'Pending', pay: 'UPI', daysAgo: 1, items: [[48, 1], [51, 1]] },
  { num: 'NXR-20261206-K108B5', name: 'Tanvi Verma', email: 'tanvi.v@example.in', phone: '+91 9910223388', city: 'Jaipur', state: 'Rajasthan', pin: '302001', status: 'Confirmed', pay: 'Credit / Debit Card', daysAgo: 0, items: [[7, 1], [60, 2], [58, 1]] },
];

export const SAMPLE_ORDERS = ORDER_BLUEPRINTS.map((bp, oIdx) => {
  const orderId = makeUUID('80000000', oIdx + 1);
  const items = bp.items.map(([pIndex, qty], iIdx) => {
    const prod = PRODUCTS[pIndex];
    const lineTotal = prod.price * qty;
    return {
      id: makeUUID('81000000', oIdx * 10 + iIdx + 1),
      order_id: orderId,
      product_id: prod.id,
      product_name: prod.name,
      brand_name: prod.brand.name,
      category_name: prod.category.name,
      sku: prod.sku,
      thumbnail_url: prod.thumbnail_url,
      variant_label: prod.variants[0] ? `${prod.variants[0].variant_type}: ${prod.variants[0].variant_value}` : '',
      unit_price: prod.price,
      quantity: qty,
      line_total: lineTotal,
    };
  });
  const subtotal = items.reduce((sum, i) => sum + i.line_total, 0);
  const discount = subtotal >= 15000 ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal - discount >= 1499 ? 0 : 79;
  const total = subtotal - discount + shipping;
  const createdAt = new Date(Date.UTC(2026, 11, 6 - bp.daysAgo, 9, 30)).toISOString();

  return {
    id: orderId,
    order_number: bp.num,
    customer_name: bp.name,
    customer_email: bp.email,
    customer_phone: bp.phone,
    shipping_address: `42 Residency Enclave, Sector ${oIdx + 4}`,
    city: bp.city,
    state: bp.state,
    pin_code: bp.pin,
    payment_method: bp.pay,
    payment_status: bp.pay === 'Cash on Delivery' ? 'COD Pending' : 'Paid (Demo)',
    status: bp.status,
    coupon_code: discount > 0 ? 'NEXORA10' : null,
    subtotal,
    discount_amount: discount,
    shipping_amount: shipping,
    total_amount: total,
    created_at: createdAt,
    items,
  };
});

export const SAMPLE_INVENTORY_TRANSACTIONS = PRODUCTS.slice(0, 12).map((p, i) => ({
  id: makeUUID('90000000', i + 1),
  product_id: p.id,
  product_name: p.name,
  sku: p.sku,
  change_amount: i % 3 === 0 ? -2 : 20,
  previous_stock: Math.max(0, p.stock_quantity - (i % 3 === 0 ? -2 : 20)),
  new_stock: p.stock_quantity,
  reason: i % 3 === 0 ? 'sale' : 'restock',
  notes: i % 3 === 0 ? 'Fulfilled regional order' : 'Initial Bengaluru warehouse batch',
  created_at: new Date(Date.UTC(2026, 11, 1 + (i % 5), 11, 0)).toISOString(),
}));

export const SAMPLE_ADMIN_LOGS = [
  { id: makeUUID('95000000', 1), admin_email: 'admin@nexora.in', action: 'Published Banner', entity_type: 'Banner', entity_name: 'Precision Tech & Craft Hero', details: 'Activated Season 2026 hero slide', created_at: '2026-12-06T06:30:00Z' },
  { id: makeUUID('95000000', 2), admin_email: 'admin@nexora.in', action: 'Updated Order Status', entity_type: 'Order', entity_name: 'NXR-20261204-H855C6', details: 'Marked order as Shipped via BlueDart Express', created_at: '2026-12-05T17:15:00Z' },
  { id: makeUUID('95000000', 3), admin_email: 'admin@nexora.in', action: 'Created Coupon', entity_type: 'Coupon', entity_name: 'TECH15', details: '15% off up to ₹4,500 on electronics & gaming', created_at: '2026-12-04T12:10:00Z' },
  { id: makeUUID('95000000', 4), admin_email: 'admin@nexora.in', action: 'Low Stock Flagged', entity_type: 'Inventory', entity_name: 'HyperForge Titan 16 RTX 4070', details: 'Stock dropped to 5 units — reorder queued', created_at: '2026-12-03T15:40:00Z' },
];

export {
  BRANDS,
  CATEGORIES,
  COUPONS,
  DEFAULT_STORE_SETTINGS,
  HOMEPAGE_BANNERS,
  LIFESTYLE_COLLECTIONS,
};
