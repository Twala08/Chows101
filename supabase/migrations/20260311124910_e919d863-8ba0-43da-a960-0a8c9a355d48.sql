
-- Drop all UPDATE policies on orders and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Admins can update orders" ON public.orders;
DROP POLICY IF EXISTS "Drivers can update assigned orders" ON public.orders;
DROP POLICY IF EXISTS "Merchants can update orders" ON public.orders;
DROP POLICY IF EXISTS "Users can cancel own orders" ON public.orders;
DROP POLICY IF EXISTS "Drivers can accept available orders" ON public.orders;

CREATE POLICY "Admins can update orders" ON public.orders FOR UPDATE TO public USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Drivers can update assigned orders" ON public.orders FOR UPDATE TO public USING (auth.uid() = driver_id);

CREATE POLICY "Merchants can update orders" ON public.orders FOR UPDATE TO public USING (has_role(auth.uid(), 'merchant'::app_role));

CREATE POLICY "Users can cancel own orders" ON public.orders FOR UPDATE TO authenticated
USING ((auth.uid() = user_id) AND (status = ANY (ARRAY['Received'::order_status, 'Preparing'::order_status])))
WITH CHECK ((auth.uid() = user_id) AND (status = 'Cancelled'::order_status));

CREATE POLICY "Drivers can accept available orders" ON public.orders FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'driver'::app_role) AND status = 'Ready for Pickup'::order_status AND driver_id IS NULL)
WITH CHECK (has_role(auth.uid(), 'driver'::app_role) AND status = 'In Transit'::order_status AND driver_id = auth.uid());
