-- Create a function to update user role based on metadata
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
  
  -- Insert the role based on what the user selected during signup
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, selected_role::app_role);
  
  RETURN NEW;
END;
$$;