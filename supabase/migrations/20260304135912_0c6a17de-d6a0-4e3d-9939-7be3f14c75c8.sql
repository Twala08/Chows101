CREATE TYPE public.application_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TABLE public.driver_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  email text,
  phone text NOT NULL,
  vehicle_type text NOT NULL DEFAULT 'car',
  license_number text,
  notes text,
  status application_status NOT NULL DEFAULT 'pending',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.driver_applications ENABLE ROW LEVEL SECURITY;

-- Users can submit their own application
CREATE POLICY "Users can insert own application"
ON public.driver_applications FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can view own applications
CREATE POLICY "Users can view own applications"
ON public.driver_applications FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- Admins can view all applications
CREATE POLICY "Admins can view all applications"
ON public.driver_applications FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Admins can update applications (approve/reject)
CREATE POLICY "Admins can update applications"
ON public.driver_applications FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Trigger for updated_at
CREATE TRIGGER update_driver_applications_updated_at
  BEFORE UPDATE ON public.driver_applications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
