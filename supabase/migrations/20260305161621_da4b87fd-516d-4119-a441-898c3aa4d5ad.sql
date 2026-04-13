
-- Add delivery_type column to orders (default 'delivery' for existing orders)
ALTER TABLE public.orders ADD COLUMN delivery_type text NOT NULL DEFAULT 'delivery';
