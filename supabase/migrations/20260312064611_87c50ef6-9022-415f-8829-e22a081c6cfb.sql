
-- Create a public storage bucket for product images
INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true);

-- Allow anyone to view product images
CREATE POLICY "Anyone can view product images" ON storage.objects FOR SELECT USING (bucket_id = 'product-images');

-- Allow authenticated admins/merchants to upload product images
CREATE POLICY "Admins and merchants can upload product images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'product-images' AND (
    public.has_role(auth.uid(), 'admin'::public.app_role) OR 
    public.has_role(auth.uid(), 'merchant'::public.app_role)
  )
);

-- Allow authenticated admins/merchants to delete product images
CREATE POLICY "Admins and merchants can delete product images" ON storage.objects FOR DELETE TO authenticated USING (
  bucket_id = 'product-images' AND (
    public.has_role(auth.uid(), 'admin'::public.app_role) OR 
    public.has_role(auth.uid(), 'merchant'::public.app_role)
  )
);
