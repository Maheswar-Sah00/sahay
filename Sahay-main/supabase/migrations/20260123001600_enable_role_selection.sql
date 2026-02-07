-- Enable role selection during signup while maintaining security
-- Users can choose 'teacher' or 'crp' roles
-- Admin role assignment is blocked and must be done manually

CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  selected_role text;
BEGIN
  -- Get the role from user metadata, default to 'teacher'
  selected_role := COALESCE(NEW.raw_user_meta_data->>'selected_role', 'teacher');
  
  -- SECURITY: Block admin role assignment via signup
  -- Only allow 'teacher' and 'crp' roles during self-registration
  IF selected_role NOT IN ('teacher', 'crp') THEN
    selected_role := 'teacher'; -- Default to teacher for invalid roles
  END IF;
  
  -- Insert the validated role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, selected_role::app_role);
  
  RETURN NEW;
END;
$$;
