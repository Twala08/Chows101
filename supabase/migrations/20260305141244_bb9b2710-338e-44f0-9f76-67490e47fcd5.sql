
-- Create categories table for admin-customizable categories
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Admins can manage categories" ON public.categories FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Merchants can manage categories" ON public.categories FOR ALL TO authenticated USING (has_role(auth.uid(), 'merchant'::app_role));

-- Seed default categories
INSERT INTO public.categories (name, sort_order) VALUES
  ('Specials', 0),
  ('Bites', 1),
  ('Samoosas', 2),
  ('Bunnies', 3),
  ('Mini Bunnies', 4),
  ('Curries', 5),
  ('Toasted Sandwiches', 6),
  ('Burgers', 7),
  ('Chips', 8),
  ('Daily Specials', 9);

-- Add special fields to products
ALTER TABLE public.products
  ADD COLUMN is_special boolean NOT NULL DEFAULT false,
  ADD COLUMN special_price numeric NULL,
  ADD COLUMN special_label text NULL;
