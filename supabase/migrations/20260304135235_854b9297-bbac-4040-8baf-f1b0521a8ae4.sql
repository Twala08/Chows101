CREATE TABLE public.stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text,
  branch_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage stores" ON public.stores FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can view stores" ON public.stores FOR SELECT TO authenticated
USING (true);

-- Seed existing branches
INSERT INTO public.stores (name, address, branch_key) VALUES
  ('CHOWZ Fourways', 'Fourways, Johannesburg', 'Fourways'),
  ('CHOWZ Rosebank', 'Rosebank, Johannesburg', 'Rosebank');
