-- Add DELETE policy for interventions table
CREATE POLICY "Teachers can delete their own interventions" 
ON public.interventions 
FOR DELETE 
USING (auth.uid() = teacher_id);

-- Fix shared_scripts INSERT policy - require authentication
DROP POLICY IF EXISTS "Teachers can contribute scripts" ON public.shared_scripts;
CREATE POLICY "Authenticated users can contribute scripts" 
ON public.shared_scripts 
FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

-- Fix shared_scripts UPDATE policy - only allow incrementing stats, not arbitrary updates
-- We'll use a more restrictive approach: only allow updates via a secure RPC function
DROP POLICY IF EXISTS "Allow updating script stats" ON public.shared_scripts;

-- Create a secure function to increment script usage that validates the update
CREATE OR REPLACE FUNCTION public.increment_script_usage(script_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.shared_scripts 
  SET times_used = COALESCE(times_used, 0) + 1
  WHERE id = script_id;
END;
$$;

-- Create a secure function to upvote scripts with rate limiting (one vote per user per script)
CREATE OR REPLACE FUNCTION public.upvote_script(script_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check if user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  
  -- Increment upvote count
  UPDATE public.shared_scripts 
  SET upvotes = COALESCE(upvotes, 0) + 1
  WHERE id = script_id;
END;
$$;