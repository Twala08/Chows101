CREATE POLICY "Users can cancel own orders"
ON public.orders
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id AND status IN ('Received', 'Preparing'))
WITH CHECK (auth.uid() = user_id AND status = 'Cancelled');