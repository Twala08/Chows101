-- Dev mode: allow any authenticated user to manage their own roles
CREATE POLICY "Users can insert own roles (dev)"
ON public.user_roles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own roles (dev)"
ON public.user_roles FOR DELETE TO authenticated
USING (auth.uid() = user_id);
