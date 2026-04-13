
-- Drop all restrictive UPDATE policies on orders and recreate as PERMISSIVE

DROP POLICY IF EXISTS "Admins can update orders" ON public.orders;
DROP POLICY IF EXISTS "Drivers can accept available orders" ON public.orders;
DROP POLICY IF EXISTS "Drivers can update assigned orders" ON public.orders;
DROP POLICY IF EXISTS "Merchants can update orders" ON public.orders;
DROP POLICY IF EXISTS "Users can cancel own orders" ON public.orders;

-- Recreate as PERMISSIVE (default)
CREATE POLICY "Admins can update orders" ON public.orders
FOR UPDATE TO public USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Drivers can accept available orders" ON public.orders
FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'driver'::app_role) AND status = 'Ready for Pickup'::order_status AND driver_id IS NULL);

CREATE POLICY "Drivers can update assigned orders" ON public.orders
FOR UPDATE TO public USING (auth.uid() = driver_id);

CREATE POLICY "Merchants can update orders" ON public.orders
FOR UPDATE TO public USING (has_role(auth.uid(), 'merchant'::app_role));

CREATE POLICY "Users can cancel own orders" ON public.orders
FOR UPDATE TO authenticated
USING (auth.uid() = user_id AND status IN ('Received'::order_status, 'Preparing'::order_status))
WITH CHECK (auth.uid() = user_id AND status = 'Cancelled'::order_status);

-- Also fix SELECT policies (same issue)
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
DROP POLICY IF EXISTS "Drivers can view assigned orders" ON public.orders;
DROP POLICY IF EXISTS "Drivers can view available orders" ON public.orders;
DROP POLICY IF EXISTS "Merchants can view all orders" ON public.orders;
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;

CREATE POLICY "Admins can view all orders" ON public.orders
FOR SELECT TO public USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Drivers can view assigned orders" ON public.orders
FOR SELECT TO public USING (auth.uid() = driver_id);

CREATE POLICY "Drivers can view available orders" ON public.orders
FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'driver'::app_role) AND status = 'Ready for Pickup'::order_status AND driver_id IS NULL);

CREATE POLICY "Merchants can view all orders" ON public.orders
FOR SELECT TO public USING (has_role(auth.uid(), 'merchant'::app_role));

CREATE POLICY "Users can view own orders" ON public.orders
FOR SELECT TO public USING (auth.uid() = user_id);

-- Fix INSERT policy too
DROP POLICY IF EXISTS "Users can create orders" ON public.orders;
CREATE POLICY "Users can create orders" ON public.orders
FOR INSERT TO public WITH CHECK (auth.uid() = user_id);
