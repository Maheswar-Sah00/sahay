-- Fix CRP statistics functions to use auth.uid() instead of accepting user_id as parameter
-- This prevents authorization bypass where a malicious user could call these functions with another user's ID

-- Fix get_cluster_intervention_stats to use auth.uid() directly
CREATE OR REPLACE FUNCTION public.get_cluster_intervention_stats()
RETURNS TABLE(
  cluster_id uuid, 
  cluster_name text, 
  total_interventions bigint, 
  successful_interventions bigint, 
  failed_interventions bigint, 
  unrated_interventions bigint, 
  success_rate numeric, 
  teacher_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    c.id AS cluster_id,
    c.name AS cluster_name,
    COUNT(i.id) AS total_interventions,
    COUNT(CASE WHEN i.worked = true THEN 1 END) AS successful_interventions,
    COUNT(CASE WHEN i.worked = false THEN 1 END) AS failed_interventions,
    COUNT(CASE WHEN i.worked IS NULL THEN 1 END) AS unrated_interventions,
    CASE 
      WHEN COUNT(CASE WHEN i.worked IS NOT NULL THEN 1 END) > 0 
      THEN ROUND(COUNT(CASE WHEN i.worked = true THEN 1 END)::NUMERIC / 
           COUNT(CASE WHEN i.worked IS NOT NULL THEN 1 END)::NUMERIC * 100, 1)
      ELSE 0 
    END AS success_rate,
    COUNT(DISTINCT tc.teacher_user_id) AS teacher_count
  FROM public.clusters c
  INNER JOIN public.cluster_assignments ca ON ca.cluster_id = c.id AND ca.crp_user_id = auth.uid()
  LEFT JOIN public.teacher_clusters tc ON tc.cluster_id = c.id
  LEFT JOIN public.interventions i ON i.teacher_id = tc.teacher_user_id
  GROUP BY c.id, c.name
$$;

-- Fix get_cluster_common_struggles to use auth.uid() directly
CREATE OR REPLACE FUNCTION public.get_cluster_common_struggles()
RETURNS TABLE(
  grade text, 
  subject text, 
  situation_pattern text, 
  occurrence_count bigint, 
  success_rate numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    cl.grade,
    cl.subject,
    LEFT(i.situation, 100) AS situation_pattern,
    COUNT(*) AS occurrence_count,
    CASE 
      WHEN COUNT(CASE WHEN i.worked IS NOT NULL THEN 1 END) > 0 
      THEN ROUND(COUNT(CASE WHEN i.worked = true THEN 1 END)::NUMERIC / 
           COUNT(CASE WHEN i.worked IS NOT NULL THEN 1 END)::NUMERIC * 100, 1)
      ELSE NULL 
    END AS success_rate
  FROM public.interventions i
  INNER JOIN public.teacher_clusters tc ON tc.teacher_user_id = i.teacher_id
  INNER JOIN public.cluster_assignments ca ON ca.cluster_id = tc.cluster_id AND ca.crp_user_id = auth.uid()
  LEFT JOIN public.classes cl ON cl.id = i.class_id
  GROUP BY cl.grade, cl.subject, LEFT(i.situation, 100)
  ORDER BY occurrence_count DESC
  LIMIT 20
$$;

-- Fix get_cluster_time_patterns to use auth.uid() directly
CREATE OR REPLACE FUNCTION public.get_cluster_time_patterns()
RETURNS TABLE(
  hour_of_day integer, 
  day_of_week integer, 
  intervention_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    EXTRACT(HOUR FROM i.created_at)::INTEGER AS hour_of_day,
    EXTRACT(DOW FROM i.created_at)::INTEGER AS day_of_week,
    COUNT(*) AS intervention_count
  FROM public.interventions i
  INNER JOIN public.teacher_clusters tc ON tc.teacher_user_id = i.teacher_id
  INNER JOIN public.cluster_assignments ca ON ca.cluster_id = tc.cluster_id AND ca.crp_user_id = auth.uid()
  GROUP BY EXTRACT(HOUR FROM i.created_at), EXTRACT(DOW FROM i.created_at)
  ORDER BY intervention_count DESC
$$;