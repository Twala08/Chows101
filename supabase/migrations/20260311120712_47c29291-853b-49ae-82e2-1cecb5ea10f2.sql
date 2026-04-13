
DROP POLICY "Drivers can accept available orders" ON public.orders;

CREATE POLICY "Drivers can accept available orders"
ON public.orders
FOR UPDATE
TO authenticated
USING (
  has_role(auth.uid(), 'driver'::app_role)
  AND status = 'Ready for Pickup'::order_status
  AND driver_id IS NULL
)
WITH CHECK (
  has_role(auth.uid(), 'driver'::app_role)
  AND status = 'In Transit'::order_status
  AND driver_id = auth.uid()
);
