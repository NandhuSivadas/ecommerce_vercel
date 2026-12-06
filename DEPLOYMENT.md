# NEXORA — Production Deployment Guide (Supabase + GitHub + Vercel)

This guide walks through deploying **NEXORA** to production on **Vercel** with **Supabase** (PostgreSQL, Auth, Storage, Row Level Security, and server-side checkout RPCs)—with zero reliance on localhost, SQLite, or local files.

---

## 1. Create a Supabase Project

1. Sign in at [supabase.com](https://supabase.com/) and click **New project**.
2. Choose your organization, set a project name (e.g., `nexora-prod`), choose a strong database password, and select a region close to India (e.g., **Mumbai `ap-south-1`** or **Singapore `ap-southeast-1`**).
3. Wait ~1–2 minutes for provisioning to finish.
4. Go to **Project Settings → API** and note down:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **Anon / Public Key** (`VITE_SUPABASE_ANON_KEY`)
   > ⚠️ **Security Note:** Never expose the `service_role` key in frontend code or `.env` variables prefixed with `VITE_`.

---

## 2. Configure PostgreSQL Tables

1. In your Supabase dashboard, open **SQL Editor → New query**.
2. Copy and run the contents of `supabase/migrations/001_schema.sql`.
   - This creates all 17 relational tables (`admin_users`, `categories`, `brands`, `products`, `product_images`, `product_variants`, `product_specifications`, `product_passports`, `price_history`, `inventory_transactions`, `coupons`, `orders`, `order_items`, `homepage_banners`, `reviews`, `store_settings`, `admin_activity_logs`), constraints, indexes, and the `public.is_admin()` helper.
3. Next, run `supabase/migrations/003_rpc_functions.sql` to create the server-side functions:
   - `public.validate_coupon(code, subtotal)`
   - `public.create_guest_order(...)` (calculates prices, discounts, shipping, and stock deductions strictly on PostgreSQL—never trusting frontend prices)
   - `public.admin_adjust_stock(...)`
4. *(Optional Demo Seed)* Run `supabase/seed.sql` in the SQL Editor to populate 8 categories, 24 brands, 72 Indian-market products (in INR ₹), banners, coupons, sample reviews, price history, and sample orders. The script uses `ON CONFLICT` and can be re-run safely without duplicating data.

---

## 3. Enable Row Level Security (RLS) Policies

1. Open **SQL Editor → New query**.
2. Copy and run `supabase/migrations/002_rls_and_storage.sql`.
3. Verify in **Database → Tables** that RLS is enabled on all tables:
   - **Public guests (`anon`)** can only `SELECT` active/published records (`is_active = true`, `status = 'approved'` for reviews) and submit pending reviews (`status = 'pending'`).
   - **Public guests** cannot directly modify products, categories, brands, inventory, banners, coupons, settings, or read/modify orders.
   - **Only authenticated users present in `public.admin_users`** (`public.is_admin()`) can perform admin CRUD operations.

---

## 4. Configure Supabase Storage

`supabase/migrations/002_rls_and_storage.sql` automatically creates the `nexora-media` bucket (public read, 5 MB limit, image MIME types only) and attaches Storage RLS policies so:
- Anyone can view product, category, brand, and banner images.
- Only authenticated admins (`public.is_admin()`) can upload, update, or delete media objects inside `nexora-media`.

To verify in the dashboard:
1. Go to **Storage → Buckets** and confirm `nexora-media` exists and is marked **Public**.
2. In the Admin Dashboard, any image uploaded under Products, Categories, Brands, or Homepage Content uploads directly into `nexora-media/products/`, `categories/`, `brands/`, or `banners/`.

---

## 5. Create the Administrator Account

Administrator credentials are never hardcoded in source code. Create your admin user directly in Supabase Auth:

1. In Supabase, go to **Authentication → Users → Add user → Create new user**.
2. Enter your desired administrator email and a strong password, and check **Auto Confirm User**.
3. Copy the newly created user's **UUID** (`id` column in `Authentication → Users`).
4. Open **SQL Editor** and insert the admin into `public.admin_users`:

```sql
INSERT INTO public.admin_users (user_id, email, full_name)
VALUES (
  'PASTE-YOUR-AUTH-USER-UUID-HERE',
  'your-admin-email@example.com',
  'NEXORA Administrator'
)
ON CONFLICT (user_id) DO NOTHING;
```

5. You can now sign in at `/admin/login` using that email and password.

*(Optional)* Under **Authentication → Sign In / Providers**, disable public **Sign Ups** if you want to prevent self-registration on the Auth project entirely—only invited/admin-created users can exist.

---

## 6. Connect GitHub

1. Initialize Git (if not already done) and push the project to a GitHub repository:

```bash
git init
git add .
git commit -m "Initial NEXORA e-commerce platform"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

2. Confirm `.env` is **not** tracked (only `.env.example` should be committed).

---

## 7. Import the Project into Vercel

1. Log in at [vercel.com](https://vercel.com/) and click **Add New… → Project**.
2. Select your GitHub repository (`<your-repo>`).
3. Vercel automatically detects `vercel.json` and Vite:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Notice `vercel.json` includes the SPA rewrite rule so direct navigation and page refreshes on routes like `/products`, `/bundle-builder`, `/admin/orders` resolve to `index.html`.

---

## 8. Configure Environment Variables on Vercel

Before clicking Deploy (or in **Project Settings → Environment Variables**):

Add these two variables for **Production**, **Preview**, and **Development**:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Supabase Project URL (`https://<ref>.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase `anon` public key |

---

## 9. Deploy

1. Click **Deploy**.
2. Once the build succeeds, open your `.vercel.app` URL.
3. Verify:
   - Homepage banners, 8 categories, and 72 products load from Supabase PostgreSQL.
   - Direct URL navigation (e.g., refreshing `/products/kroma-x1-pro-5g-smartphone-256gb-nxr-el-001` or `/lifestyle`) works without 404 errors.
   - Guest checkout generates a real `NXR-...` order persisted in `public.orders`.
   - `/admin/login` signs in with your Supabase Auth admin account and `/admin` displays live database analytics.

---

## 10. Updating the Live Website After Pushing to GitHub

Vercel watches your `main` branch automatically:

1. Make code changes locally and verify with `npm run build`.
2. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Describe your update"
   git push origin main
   ```
3. Vercel automatically triggers a new production build and promotes it upon completion.
4. If you add new database schema changes in `supabase/migrations/`, run the new SQL migration in your Supabase SQL Editor before or alongside your deployment.
