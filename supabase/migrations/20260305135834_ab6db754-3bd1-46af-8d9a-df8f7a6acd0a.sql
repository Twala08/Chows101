
-- Allow drivers to view "Ready for Pickup" orders that have no driver assigned yet
CREATE POLICY "Drivers can view available orders"
ON public.orders FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'driver'::app_role)
  AND status = 'Ready for Pickup'
  AND driver_id IS NULL
);

-- Allow drivers to accept available orders (update driver_id and status)
CREATE POLICY "Drivers can accept available orders"
ON public.orders FOR UPDATE
TO authenticated
USING (
  has_role(auth.uid(), 'driver'::app_role)
  AND status = 'Ready for Pickup'
  AND driver_id IS NULL
);
