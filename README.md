# NEXORA — Next-Generation Multi-Category E-Commerce Platform

NEXORA is a modern, responsive, multi-category marketplace (INR ₹) built with **React + Vite + Tailwind CSS + Recharts + Lucide Icons** on the frontend and **Supabase (PostgreSQL, Auth, Storage, RLS, and RPCs)** on the backend, configured for zero-config **Vercel** deployment.

## Architecture Overview

- **Guest / Public Storefront (No Login Required):**
  - Dynamic Homepage driven by admin-managed banners, featured/trending flags, and store settings
  - 8 Categories, 24 Brands, 72 curated Indian-market products with unique imagery
  - Full Product Listing with search, category/brand/price/rating/discount/availability filters, sorting, and grid/list views
  - Product Details with variant pricing, specifications, 6-month **Sample Price History** chart, **Product Passport** (demo metadata), Frequently Bought Together, and Guest Review submission
  - Innovative Experiences: **Shop by Lifestyle** (7 curated collections), **Product Comparison** (up to 4 products with difference highlighting), **Build Your Own Bundle** (tiered multi-category discounts), and **Discover Feed**
  - `localStorage`-persisted Shopping Cart, Wishlist, Comparison list, and Recently Viewed history
  - Guest Checkout validating prices, stock, coupons, and shipping strictly on PostgreSQL via `create_guest_order` RPC

- **Protected Admin Dashboard (`/admin`):**
  - Authenticated via **Supabase Auth** + `public.admin_users` RLS verification
  - Live database-driven Analytics Dashboard (Recharts revenue & category charts, stock alerts, activity log)
  - Full CRUD for Products (including Supabase Storage image uploads, specs, variants, passports), Categories, Brands, Inventory Adjustments, Orders Management, Offers & Coupons, Homepage Content & Banners, Reviews Moderation, and Store Settings

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Supabase credentials:
   ```bash
   cp .env.example .env
   ```
   *(If `.env` is left empty, the public storefront runs in **Demo Preview Mode** using the local 72-product catalog so you can preview all guest features immediately. Connect Supabase for live PostgreSQL persistence, checkout RPCs, Storage uploads, and Admin Auth.)*
3. Start the dev server:
   ```bash
   npm run dev
   ```

## Regenerating `supabase/seed.sql`

If you update `src/data/productsPart1.js`, `src/data/productsPart2.js`, or `src/data/categoriesAndBrands.js`:
```bash
node scripts/generate-seed.mjs
```

## Production Security Checklist (Before Live Commercial Launch)
- Replace mock payment confirmation in `CheckoutPage.jsx` with a verified payment gateway (Razorpay / Stripe webhook verification).
- Restrict `create_guest_order` with rate limiting / Edge Function CAPTCHA if opening to untrusted public traffic.
- Enforce multi-factor authentication (MFA) on Supabase Auth administrator accounts.
- See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for complete Vercel + Supabase production setup.
