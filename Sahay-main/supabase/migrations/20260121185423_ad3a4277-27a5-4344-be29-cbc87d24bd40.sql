-- SECURITY FIX: Prevent privilege escalation via user metadata
-- Always assign 'teacher' role regardless of user-supplied metadata
-- Admin/CRP roles must be assigned through a separate admin-controlled process

CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- SECURITY: Always assign 'teacher' role to prevent privilege escalation
  -- Higher-level roles (crp, admin) must be assigned by administrators
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'teacher'::app_role);
  
  RETURN NEW;
END;
$$;