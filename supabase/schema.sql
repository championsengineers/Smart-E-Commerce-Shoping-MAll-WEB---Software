-- SMART SHOPPING MALL — Complete Supabase PostgreSQL Schema
-- Run this SQL once in your Supabase Dashboard -> SQL Editor for project: jtlndoybotpdqdsaidi

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Mall Configuration & Settings
CREATE TABLE IF NOT EXISTS public.mall_settings (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Categories
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  banner_image TEXT DEFAULT '',
  subcategories JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Products
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  category_id TEXT NOT NULL REFERENCES public.categories(id) ON UPDATE CASCADE,
  subcategory TEXT NOT NULL DEFAULT '',
  description TEXT DEFAULT '',
  original_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_percent INTEGER NOT NULL DEFAULT 0,
  quantity INTEGER NOT NULL DEFAULT 0,
  in_stock BOOLEAN NOT NULL DEFAULT TRUE,
  brand TEXT NOT NULL DEFAULT '',
  size TEXT DEFAULT '',
  color TEXT DEFAULT '',
  rating NUMERIC(3,2) NOT NULL DEFAULT 4.5,
  review_count INTEGER NOT NULL DEFAULT 0,
  barcode TEXT NOT NULL,
  date_added TEXT NOT NULL DEFAULT '',
  total_units_sold INTEGER NOT NULL DEFAULT 0,
  today_sales_qty INTEGER NOT NULL DEFAULT 0,
  monthly_sales_qty INTEGER NOT NULL DEFAULT 0,
  is_demo_data BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Inventory Adjustment Logs
CREATE TABLE IF NOT EXISTS public.inventory_logs (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  previous_qty INTEGER NOT NULL,
  new_qty INTEGER NOT NULL,
  delta INTEGER NOT NULL,
  reason TEXT DEFAULT 'Manual Stock Update',
  updated_by TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Orders (Drives Today Sales, Monthly Sales & Annual Sales)
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT DEFAULT '',
  customer_email TEXT DEFAULT '',
  delivery_type TEXT NOT NULL CHECK (delivery_type IN ('home_delivery', 'in_store_pickup')),
  shipping_address TEXT DEFAULT '',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  coupon_code TEXT DEFAULT '',
  gst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  delivery_charge NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  order_status TEXT NOT NULL CHECK (order_status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned')),
  transaction_id TEXT DEFAULT '',
  invoice_id TEXT DEFAULT '',
  is_pos_order BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo_data BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Billing & GST Invoices
CREATE TABLE IF NOT EXISTS public.invoices (
  id TEXT PRIMARY KEY,
  invoice_number TEXT NOT NULL UNIQUE,
  order_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT DEFAULT '',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  taxable_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  cgst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  sgst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_gst NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL,
  transaction_id TEXT DEFAULT '',
  payment_status TEXT NOT NULL,
  verification_code TEXT NOT NULL,
  is_pos BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo_data BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Payment Gateway Ledger
CREATE TABLE IF NOT EXISTS public.payments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  method TEXT NOT NULL,
  provider_ref TEXT DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('initiated', 'verified', 'failed', 'refunded')),
  verified_by_server BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo_data BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Offers & Discounts
CREATE TABLE IF NOT EXISTS public.offers (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  offer_type TEXT NOT NULL,
  coupon_code TEXT NOT NULL UNIQUE,
  discount_percent INTEGER NOT NULL DEFAULT 0,
  max_discount NUMERIC(12,2) NOT NULL DEFAULT 0,
  min_purchase NUMERIC(12,2) NOT NULL DEFAULT 0,
  category_id TEXT DEFAULT 'all',
  usage_limit INTEGER NOT NULL DEFAULT 100,
  used_count INTEGER NOT NULL DEFAULT 0,
  start_date TEXT DEFAULT '',
  end_date TEXT DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Customer Feedback & Reviews
CREATE TABLE IF NOT EXISTS public.feedback (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  feedback_type TEXT NOT NULL,
  product_id TEXT DEFAULT NULL,
  product_name TEXT DEFAULT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  review_image_url TEXT DEFAULT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  admin_reply TEXT DEFAULT NULL,
  is_demo_data BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. CCTV Camera Registry & Security Incident Logs
CREATE TABLE IF NOT EXISTS public.cctv_cameras (
  id TEXT PRIMARY KEY,
  camera_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  section TEXT NOT NULL,
  location TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('online', 'offline', 'unconfigured')),
  stream_protocol TEXT NOT NULL DEFAULT 'unconfigured',
  stream_endpoint TEXT DEFAULT '',
  recording_available BOOLEAN NOT NULL DEFAULT FALSE,
  last_checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.security_logs (
  id TEXT PRIMARY KEY,
  camera_id TEXT NOT NULL,
  camera_name TEXT NOT NULL,
  location TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  incident_title TEXT NOT NULL,
  description TEXT DEFAULT '',
  reported_by_uid TEXT NOT NULL,
  reported_by_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open', 'investigating', 'resolved')),
  incident_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Parking Slots & Entry/Exit Records
CREATE TABLE IF NOT EXISTS public.parking_slots (
  id TEXT PRIMARY KEY,
  slot_code TEXT NOT NULL UNIQUE,
  zone TEXT NOT NULL,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('two_wheeler', 'four_wheeler')),
  status TEXT NOT NULL CHECK (status IN ('available', 'occupied', 'reserved')),
  sensor_id TEXT DEFAULT '',
  current_ticket_id TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.parking_records (
  id TEXT PRIMARY KEY,
  ticket_code TEXT NOT NULL UNIQUE,
  slot_id TEXT NOT NULL,
  slot_code TEXT NOT NULL,
  vehicle_number TEXT NOT NULL,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('two_wheeler', 'four_wheeler')),
  entry_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  exit_time TIMESTAMPTZ DEFAULT NULL,
  fee_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  status TEXT NOT NULL CHECK (status IN ('parked', 'exited')),
  recorded_by_uid TEXT NOT NULL,
  is_demo_data BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Staff Management & Employees HR
CREATE TABLE IF NOT EXISTS public.staff (
  id TEXT PRIMARY KEY,
  uid TEXT DEFAULT '',
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  role TEXT NOT NULL,
  department TEXT DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.employees (
  id TEXT PRIMARY KEY,
  employee_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  designation TEXT NOT NULL,
  department TEXT NOT NULL,
  shift TEXT NOT NULL DEFAULT 'Morning (9 AM - 6 PM)',
  monthly_salary NUMERIC(12,2) NOT NULL DEFAULT 0,
  joined_date TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('active', 'on_leave', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.staff_logs (
  id TEXT PRIMARY KEY,
  staff_uid TEXT NOT NULL,
  staff_email TEXT NOT NULL,
  role TEXT NOT NULL,
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  details TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Expense Management
CREATE TABLE IF NOT EXISTS public.expenses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  expense_date TEXT NOT NULL,
  notes TEXT DEFAULT '',
  recorded_by_uid TEXT NOT NULL,
  is_demo_data BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Admin & User Login Audit Records
CREATE TABLE IF NOT EXISTS public.admin_login_records (
  id TEXT PRIMARY KEY,
  user_uid TEXT DEFAULT '',
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL,
  auth_provider TEXT NOT NULL DEFAULT 'supabase_email',
  login_status TEXT NOT NULL DEFAULT 'success',
  user_agent TEXT DEFAULT '',
  logged_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id TEXT PRIMARY KEY,
  target_user_id TEXT DEFAULT NULL,
  target_role TEXT DEFAULT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sales Aggregation Views (Today, Monthly, Annual)
CREATE OR REPLACE VIEW public.today_sales_summary AS
SELECT
  DATE(created_at) AS sale_date,
  COUNT(*) AS total_orders,
  COALESCE(SUM(total_amount), 0) AS total_revenue,
  COALESCE(SUM(gst_amount), 0) AS total_gst
FROM public.orders
WHERE order_status NOT IN ('cancelled', 'returned')
  AND DATE(created_at) = CURRENT_DATE
GROUP BY DATE(created_at);

CREATE OR REPLACE VIEW public.monthly_sales_summary AS
SELECT
  TO_CHAR(created_at, 'YYYY-MM') AS sale_month,
  COUNT(*) AS total_orders,
  COALESCE(SUM(total_amount), 0) AS total_revenue,
  COALESCE(SUM(gst_amount), 0) AS total_gst
FROM public.orders
WHERE order_status NOT IN ('cancelled', 'returned')
GROUP BY TO_CHAR(created_at, 'YYYY-MM')
ORDER BY sale_month DESC;

CREATE OR REPLACE VIEW public.annual_sales_summary AS
SELECT
  EXTRACT(YEAR FROM created_at)::INTEGER AS sale_year,
  COUNT(*) AS total_orders,
  COALESCE(SUM(total_amount), 0) AS total_revenue,
  COALESCE(SUM(gst_amount), 0) AS total_gst
FROM public.orders
WHERE order_status NOT IN ('cancelled', 'returned')
GROUP BY EXTRACT(YEAR FROM created_at)
ORDER BY sale_year DESC;

-- Enable Row-Level Security
ALTER TABLE public.mall_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cctv_cameras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_login_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Policies allowing public catalog read + authenticated operational writes
-- (And open project-level policies for immediate Mall Console syncing; tighten to auth.role() = 'authenticated' in production)
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'mall_settings','categories','products','inventory_logs','orders','invoices',
    'payments','offers','feedback','cctv_cameras','security_logs','parking_slots',
    'parking_records','staff','employees','staff_logs','expenses','admin_login_records','notifications'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "allow_mall_select_%I" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "allow_mall_select_%I" ON public.%I FOR SELECT USING (true)', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "allow_mall_insert_%I" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "allow_mall_insert_%I" ON public.%I FOR INSERT WITH CHECK (true)', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "allow_mall_update_%I" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "allow_mall_update_%I" ON public.%I FOR UPDATE USING (true) WITH CHECK (true)', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "allow_mall_delete_%I" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "allow_mall_delete_%I" ON public.%I FOR DELETE USING (true)', tbl, tbl);
  END LOOP;
END $$;
