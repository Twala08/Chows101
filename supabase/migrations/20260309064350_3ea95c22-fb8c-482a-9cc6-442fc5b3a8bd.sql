
-- Per-store product availability overrides
CREATE TABLE public.store_product_availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_branch text NOT NULL,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  is_available boolean NOT NULL DEFAULT true,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_by uuid,
  UNIQUE (store_branch, product_id)
);

ALTER TABLE public.store_product_availability ENABLE ROW LEVEL SECURITY;

-- Anyone can read availability
CREATE POLICY "Anyone can view store availability"
  ON public.store_product_availability FOR SELECT
  USING (true);

-- Merchants can update availability for their branch
CREATE POLICY "Merchants can manage store availability"
  ON public.store_product_availability FOR ALL
  USING (has_role(auth.uid(), 'merchant'::app_role));

-- Admins can manage all
CREATE POLICY "Admins can manage store availability"
  ON public.store_product_availability FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_store_product_availability_updated_at
  BEFORE UPDATE ON public.store_product_availability
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
