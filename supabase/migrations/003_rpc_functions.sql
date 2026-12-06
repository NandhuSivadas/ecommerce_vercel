-- ============================================================================
-- NEXORA E-Commerce Platform — 003_rpc_functions.sql
-- Server-side checkout calculation, coupon validation & atomic stock controls
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Validate coupon server-side
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.validate_coupon(
  p_code TEXT,
  p_subtotal NUMERIC
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_coupon public.coupons%ROWTYPE;
  v_discount NUMERIC := 0;
BEGIN
  IF p_code IS NULL OR btrim(p_code) = '' THEN
    RETURN jsonb_build_object('valid', false, 'message', 'Please enter a coupon code.');
  END IF;

  SELECT * INTO v_coupon
  FROM public.coupons
  WHERE upper(code) = upper(btrim(p_code))
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('valid', false, 'message', 'Invalid coupon code.');
  END IF;

  IF NOT v_coupon.is_active THEN
    RETURN jsonb_build_object('valid', false, 'message', 'This coupon is currently inactive.');
  END IF;

  IF v_coupon.expires_at IS NOT NULL AND v_coupon.expires_at <= now() THEN
    RETURN jsonb_build_object('valid', false, 'message', 'This coupon has expired.');
  END IF;

  IF p_subtotal < v_coupon.min_order_value THEN
    RETURN jsonb_build_object(
      'valid', false,
      'message', format('Minimum order value of ₹%s required for this coupon.', round(v_coupon.min_order_value))
    );
  END IF;

  IF v_coupon.discount_type = 'percentage' THEN
    v_discount := round((p_subtotal * v_coupon.discount_value / 100.0), 2);
    IF v_coupon.max_discount IS NOT NULL AND v_discount > v_coupon.max_discount THEN
      v_discount := v_coupon.max_discount;
    END IF;
  ELSE
    v_discount := LEAST(v_coupon.discount_value, p_subtotal);
  END IF;

  RETURN jsonb_build_object(
    'valid', true,
    'code', v_coupon.code,
    'description', v_coupon.description,
    'discount_type', v_coupon.discount_type,
    'discount_value', v_coupon.discount_value,
    'discount_amount', v_discount,
    'message', format('Coupon %s applied! You save ₹%s.', v_coupon.code, round(v_discount))
  );
END;
$$;

-- ----------------------------------------------------------------------------
-- Secure Guest Order Checkout (NEVER trusts frontend prices or totals)
-- p_items format: [{"product_id": "uuid", "quantity": 2, "variant_id": "uuid-or-null"}]
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_guest_order(
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_customer_phone TEXT,
  p_shipping_address TEXT,
  p_city TEXT,
  p_state TEXT,
  p_pin_code TEXT,
  p_payment_method TEXT,
  p_coupon_code TEXT,
  p_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item JSONB;
  v_product RECORD;
  v_variant RECORD;
  v_qty INT;
  v_unit_price NUMERIC;
  v_line_total NUMERIC;
  v_variant_label TEXT;
  v_subtotal NUMERIC := 0;
  v_discount NUMERIC := 0;
  v_shipping NUMERIC := 0;
  v_total NUMERIC := 0;
  v_coupon_res JSONB;
  v_applied_coupon TEXT := NULL;
  v_settings public.store_settings%ROWTYPE;
  v_order_id UUID;
  v_order_number TEXT;
  v_order_items_out JSONB := '[]'::JSONB;
BEGIN
  -- Input validation
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart cannot be empty.';
  END IF;

  IF btrim(coalesce(p_customer_name, '')) = '' OR btrim(coalesce(p_customer_email, '')) = '' THEN
    RAISE EXCEPTION 'Customer name and email are required.';
  END IF;

  IF p_pin_code !~ '^[1-9][0-9]{5}$' THEN
    RAISE EXCEPTION 'Please enter a valid 6-digit Indian PIN code.';
  END IF;

  SELECT * INTO v_settings FROM public.store_settings WHERE id = 1;

  -- Pass 1: validate every item & lock product rows to prevent overselling
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := coalesce((v_item->>'quantity')::INT, 0);
    IF v_qty <= 0 OR v_qty > 50 THEN
      RAISE EXCEPTION 'Invalid quantity requested.';
    END IF;

    SELECT p.*, b.name AS brand_name, c.name AS category_name
    INTO v_product
    FROM public.products p
    LEFT JOIN public.brands b ON b.id = p.brand_id
    LEFT JOIN public.categories c ON c.id = p.category_id
    WHERE p.id = (v_item->>'product_id')::UUID
    FOR UPDATE OF p;

    IF NOT FOUND OR NOT v_product.is_active THEN
      RAISE EXCEPTION 'One or more products in your cart are no longer available.';
    END IF;

    IF v_product.stock_quantity < v_qty THEN
      RAISE EXCEPTION 'Insufficient stock for "%". Only % left.', v_product.name, v_product.stock_quantity;
    END IF;

    v_unit_price := v_product.price;
    v_variant_label := '';

    IF coalesce(v_item->>'variant_id', '') <> '' THEN
      SELECT * INTO v_variant
      FROM public.product_variants
      WHERE id = (v_item->>'variant_id')::UUID AND product_id = v_product.id;

      IF FOUND THEN
        v_unit_price := GREATEST(0, v_unit_price + v_variant.price_delta);
        v_variant_label := v_variant.variant_type || ': ' || v_variant.variant_value;
      END IF;
    END IF;

    v_line_total := round(v_unit_price * v_qty, 2);
    v_subtotal := v_subtotal + v_line_total;
  END LOOP;

  -- Coupon evaluation
  IF p_coupon_code IS NOT NULL AND btrim(p_coupon_code) <> '' THEN
    v_coupon_res := public.validate_coupon(p_coupon_code, v_subtotal);
    IF (v_coupon_res->>'valid')::BOOLEAN THEN
      v_discount := (v_coupon_res->>'discount_amount')::NUMERIC;
      v_applied_coupon := v_coupon_res->>'code';
    END IF;
  END IF;

  -- Shipping evaluation from store_settings
  IF (v_subtotal - v_discount) >= coalesce(v_settings.free_shipping_threshold, 1499) THEN
    v_shipping := 0;
  ELSE
    v_shipping := coalesce(v_settings.shipping_charge, 79);
  END IF;

  v_total := GREATEST(0, round(v_subtotal - v_discount + v_shipping, 2));
  v_order_number := 'NXR-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substring(replace(gen_random_uuid()::TEXT, '-', ''), 1, 6));

  INSERT INTO public.orders (
    order_number, customer_name, customer_email, customer_phone,
    shipping_address, city, state, pin_code,
    payment_method, payment_status, status, coupon_code,
    subtotal, discount_amount, shipping_amount, total_amount
  )
  VALUES (
    v_order_number, btrim(p_customer_name), btrim(p_customer_email), btrim(p_customer_phone),
    btrim(p_shipping_address), btrim(p_city), btrim(p_state), btrim(p_pin_code),
    p_payment_method,
    CASE WHEN p_payment_method = 'Cash on Delivery' THEN 'COD Pending' ELSE 'Paid (Demo)' END,
    'Pending',
    v_applied_coupon,
    v_subtotal, v_discount, v_shipping, v_total
  )
  RETURNING id INTO v_order_id;

  -- Pass 2: insert order_items, decrement stock, log inventory transaction
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item->>'quantity')::INT;

    SELECT p.*, b.name AS brand_name, c.name AS category_name
    INTO v_product
    FROM public.products p
    LEFT JOIN public.brands b ON b.id = p.brand_id
    LEFT JOIN public.categories c ON c.id = p.category_id
    WHERE p.id = (v_item->>'product_id')::UUID;

    v_unit_price := v_product.price;
    v_variant_label := '';
    IF coalesce(v_item->>'variant_id', '') <> '' THEN
      SELECT * INTO v_variant
      FROM public.product_variants
      WHERE id = (v_item->>'variant_id')::UUID AND product_id = v_product.id;
      IF FOUND THEN
        v_unit_price := GREATEST(0, v_unit_price + v_variant.price_delta);
        v_variant_label := v_variant.variant_type || ': ' || v_variant.variant_value;
      END IF;
    END IF;

    v_line_total := round(v_unit_price * v_qty, 2);

    INSERT INTO public.order_items (
      order_id, product_id, product_name, brand_name, category_name,
      sku, thumbnail_url, variant_label, unit_price, quantity, line_total
    )
    VALUES (
      v_order_id, v_product.id, v_product.name, coalesce(v_product.brand_name, ''),
      coalesce(v_product.category_name, ''), v_product.sku, v_product.thumbnail_url,
      v_variant_label, v_unit_price, v_qty, v_line_total
    );

    UPDATE public.products
    SET stock_quantity = stock_quantity - v_qty,
        sold_count = sold_count + v_qty
    WHERE id = v_product.id;

    INSERT INTO public.inventory_transactions (
      product_id, product_name, sku, change_amount, previous_stock, new_stock, reason, notes
    )
    VALUES (
      v_product.id, v_product.name, v_product.sku, -v_qty,
      v_product.stock_quantity, v_product.stock_quantity - v_qty,
      'sale', 'Guest order ' || v_order_number
    );

    v_order_items_out := v_order_items_out || jsonb_build_object(
      'product_id', v_product.id,
      'product_name', v_product.name,
      'brand_name', coalesce(v_product.brand_name, ''),
      'thumbnail_url', v_product.thumbnail_url,
      'variant_label', v_variant_label,
      'unit_price', v_unit_price,
      'quantity', v_qty,
      'line_total', v_line_total
    );
  END LOOP;

  RETURN jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'customer_name', btrim(p_customer_name),
    'customer_email', btrim(p_customer_email),
    'customer_phone', btrim(p_customer_phone),
    'shipping_address', btrim(p_shipping_address),
    'city', btrim(p_city),
    'state', btrim(p_state),
    'pin_code', btrim(p_pin_code),
    'payment_method', p_payment_method,
    'payment_status', CASE WHEN p_payment_method = 'Cash on Delivery' THEN 'COD Pending' ELSE 'Paid (Demo)' END,
    'status', 'Pending',
    'coupon_code', v_applied_coupon,
    'subtotal', v_subtotal,
    'discount_amount', v_discount,
    'shipping_amount', v_shipping,
    'total_amount', v_total,
    'created_at', now(),
    'items', v_order_items_out
  );
END;
$$;

-- ----------------------------------------------------------------------------
-- Admin atomic stock adjustment RPC
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_adjust_stock(
  p_product_id UUID,
  p_new_stock INT,
  p_reason TEXT DEFAULT 'manual_adjustment',
  p_notes TEXT DEFAULT ''
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_product public.products%ROWTYPE;
  v_delta INT;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required.';
  END IF;

  IF p_new_stock < 0 THEN
    RAISE EXCEPTION 'Stock quantity cannot be negative.';
  END IF;

  SELECT * INTO v_product FROM public.products WHERE id = p_product_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found.';
  END IF;

  v_delta := p_new_stock - v_product.stock_quantity;

  UPDATE public.products
  SET stock_quantity = p_new_stock
  WHERE id = p_product_id;

  INSERT INTO public.inventory_transactions (
    product_id, product_name, sku, change_amount, previous_stock, new_stock, reason, notes, created_by
  )
  VALUES (
    v_product.id, v_product.name, v_product.sku, v_delta,
    v_product.stock_quantity, p_new_stock, coalesce(p_reason, 'manual_adjustment'),
    coalesce(p_notes, ''), auth.uid()
  );

  INSERT INTO public.admin_activity_logs (admin_email, action, entity_type, entity_name, details)
  VALUES (
    coalesce(auth.jwt()->>'email', 'admin'),
    'Adjusted Stock',
    'Inventory',
    v_product.name,
    format('Stock updated from %s to %s (%s)', v_product.stock_quantity, p_new_stock, p_reason)
  );

  RETURN jsonb_build_object(
    'product_id', v_product.id,
    'previous_stock', v_product.stock_quantity,
    'new_stock', p_new_stock,
    'delta', v_delta
  );
END;
$$;

-- Grant RPC execution permissions
GRANT EXECUTE ON FUNCTION public.validate_coupon(TEXT, NUMERIC) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_guest_order(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_adjust_stock(UUID, INT, TEXT, TEXT) TO authenticated;
