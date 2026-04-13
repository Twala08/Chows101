-- Create storage bucket for driver documents
INSERT INTO storage.buckets (id, name, public) VALUES ('driver-documents', 'driver-documents', false);

-- Users can upload their own documents
CREATE POLICY "Users can upload own documents"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'driver-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Users can view their own documents
CREATE POLICY "Users can view own documents"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'driver-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Admins can view all driver documents
CREATE POLICY "Admins can view all driver documents"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'driver-documents' AND public.has_role(auth.uid(), 'admin'));

-- Add license_url and vehicle columns to driver_applications
ALTER TABLE public.driver_applications
ADD COLUMN IF NOT EXISTS license_url text,
ADD COLUMN IF NOT EXISTS vehicle_make text,
ADD COLUMN IF NOT EXISTS vehicle_model text,
ADD COLUMN IF NOT EXISTS vehicle_year text,
ADD COLUMN IF NOT EXISTS vehicle_color text,
ADD COLUMN IF NOT EXISTS vehicle_registration text;
