-- Fix upvote_script to enforce one vote per user using the ratings table
-- This prevents vote manipulation by tracking votes in community_script_ratings

CREATE OR REPLACE FUNCTION public.upvote_script(script_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Check if user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  
  -- Insert or update rating (one per user per script)
  -- Using the existing community_script_ratings table with worked=true as upvote
  INSERT INTO public.community_script_ratings 
    (shared_script_id, teacher_id, worked)
  VALUES (script_id, auth.uid(), true)
  ON CONFLICT (shared_script_id, teacher_id) 
  DO UPDATE SET worked = true;
  
  -- Note: The upvotes count can be calculated from ratings table
  -- This enforces one vote per user per script via UNIQUE constraint
END;
$$;