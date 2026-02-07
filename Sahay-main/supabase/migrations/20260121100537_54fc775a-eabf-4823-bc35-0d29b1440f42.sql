-- Table to track individual ratings on shared scripts for success rate calculation
CREATE TABLE public.community_script_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shared_script_id UUID NOT NULL REFERENCES public.shared_scripts(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL,
  worked BOOLEAN NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE(shared_script_id, teacher_id)
);

-- Enable RLS
ALTER TABLE public.community_script_ratings ENABLE ROW LEVEL SECURITY;

-- Anyone can view ratings (anonymized)
CREATE POLICY "Anyone can view ratings" 
ON public.community_script_ratings FOR SELECT 
USING (true);

-- Teachers can add their own ratings
CREATE POLICY "Teachers can rate scripts" 
ON public.community_script_ratings FOR INSERT 
WITH CHECK (auth.uid() = teacher_id);

-- Teachers can update their own ratings
CREATE POLICY "Teachers can update own ratings" 
ON public.community_script_ratings FOR UPDATE 
USING (auth.uid() = teacher_id);

-- Allow teachers to contribute scripts to the community
CREATE POLICY "Teachers can contribute scripts"
ON public.shared_scripts FOR INSERT
WITH CHECK (true);

-- Allow updating times_used and upvotes
CREATE POLICY "Allow updating script stats"
ON public.shared_scripts FOR UPDATE
USING (true);

-- Function to find matching scripts with calculated success rates
CREATE OR REPLACE FUNCTION public.find_community_scripts(
  _search_terms TEXT[],
  _grade TEXT DEFAULT NULL,
  _subject TEXT DEFAULT NULL
)
RETURNS TABLE(
  id UUID,
  situation_pattern TEXT,
  say_script TEXT,
  do_action TEXT,
  task_activity TEXT,
  grade_range TEXT,
  subject TEXT,
  times_used INTEGER,
  total_ratings BIGINT,
  success_count BIGINT,
  success_rate NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    s.id,
    s.situation_pattern,
    s.say_script,
    s.do_action,
    s.task_activity,
    s.grade_range,
    s.subject,
    s.times_used,
    COUNT(r.id) AS total_ratings,
    COUNT(CASE WHEN r.worked THEN 1 END) AS success_count,
    CASE 
      WHEN COUNT(r.id) > 0 
      THEN ROUND(COUNT(CASE WHEN r.worked THEN 1 END)::NUMERIC / COUNT(r.id)::NUMERIC * 100, 0)
      ELSE NULL 
    END AS success_rate
  FROM public.shared_scripts s
  LEFT JOIN public.community_script_ratings r ON r.shared_script_id = s.id
  WHERE 
    -- Match any of the search terms in situation pattern
    EXISTS (
      SELECT 1 FROM unnest(_search_terms) term 
      WHERE s.situation_pattern ILIKE '%' || term || '%'
    )
    -- Optional grade/subject matching for relevance
    AND (
      _grade IS NULL 
      OR s.grade_range IS NULL 
      OR s.grade_range ILIKE '%' || _grade || '%'
    )
    AND (
      _subject IS NULL 
      OR s.subject IS NULL 
      OR s.subject ILIKE '%' || _subject || '%'
    )
  GROUP BY s.id
  HAVING COUNT(r.id) >= 2  -- Only show scripts with at least 2 ratings for credibility
  ORDER BY 
    -- Prioritize by success rate, then by times used
    CASE 
      WHEN COUNT(r.id) > 0 
      THEN COUNT(CASE WHEN r.worked THEN 1 END)::NUMERIC / COUNT(r.id)::NUMERIC 
      ELSE 0 
    END DESC,
    s.times_used DESC
  LIMIT 3
$$;