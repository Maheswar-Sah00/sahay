-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('teacher', 'crp', 'admin');

-- Create user_roles table (separate from profiles per security guidelines)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'teacher',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create clusters table for CRP cluster management
CREATE TABLE public.clusters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  district TEXT,
  block TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on clusters
ALTER TABLE public.clusters ENABLE ROW LEVEL SECURITY;

-- Create cluster_assignments table to link CRPs to their clusters
CREATE TABLE public.cluster_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id UUID REFERENCES public.clusters(id) ON DELETE CASCADE NOT NULL,
  crp_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (cluster_id, crp_user_id)
);

-- Enable RLS on cluster_assignments
ALTER TABLE public.cluster_assignments ENABLE ROW LEVEL SECURITY;

-- Create teacher_clusters table to link teachers to clusters
CREATE TABLE public.teacher_clusters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id UUID REFERENCES public.clusters(id) ON DELETE CASCADE NOT NULL,
  teacher_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (cluster_id, teacher_user_id)
);

-- Enable RLS on teacher_clusters
ALTER TABLE public.teacher_clusters ENABLE ROW LEVEL SECURITY;

-- Security definer function to check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to get user's cluster IDs (for CRPs)
CREATE OR REPLACE FUNCTION public.get_crp_cluster_ids(_user_id UUID)
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT cluster_id
  FROM public.cluster_assignments
  WHERE crp_user_id = _user_id
$$;

-- Function to get aggregated intervention stats for CRP's clusters (ANONYMIZED)
CREATE OR REPLACE FUNCTION public.get_cluster_intervention_stats(_crp_user_id UUID)
RETURNS TABLE (
  cluster_id UUID,
  cluster_name TEXT,
  total_interventions BIGINT,
  successful_interventions BIGINT,
  failed_interventions BIGINT,
  unrated_interventions BIGINT,
  success_rate NUMERIC,
  teacher_count BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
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
  INNER JOIN public.cluster_assignments ca ON ca.cluster_id = c.id AND ca.crp_user_id = _crp_user_id
  LEFT JOIN public.teacher_clusters tc ON tc.cluster_id = c.id
  LEFT JOIN public.interventions i ON i.teacher_id = tc.teacher_user_id
  GROUP BY c.id, c.name
$$;

-- Function to get common struggles/patterns in CRP's clusters (ANONYMIZED - no teacher info)
CREATE OR REPLACE FUNCTION public.get_cluster_common_struggles(_crp_user_id UUID)
RETURNS TABLE (
  grade TEXT,
  subject TEXT,
  situation_pattern TEXT,
  occurrence_count BIGINT,
  success_rate NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    cl.grade,
    cl.subject,
    -- Extract key patterns from situations (first 100 chars, anonymized)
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
  INNER JOIN public.cluster_assignments ca ON ca.cluster_id = tc.cluster_id AND ca.crp_user_id = _crp_user_id
  LEFT JOIN public.classes cl ON cl.id = i.class_id
  GROUP BY cl.grade, cl.subject, LEFT(i.situation, 100)
  ORDER BY occurrence_count DESC
  LIMIT 20
$$;

-- Function to get time-based patterns (ANONYMIZED)
CREATE OR REPLACE FUNCTION public.get_cluster_time_patterns(_crp_user_id UUID)
RETURNS TABLE (
  hour_of_day INTEGER,
  day_of_week INTEGER,
  intervention_count BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    EXTRACT(HOUR FROM i.created_at)::INTEGER AS hour_of_day,
    EXTRACT(DOW FROM i.created_at)::INTEGER AS day_of_week,
    COUNT(*) AS intervention_count
  FROM public.interventions i
  INNER JOIN public.teacher_clusters tc ON tc.teacher_user_id = i.teacher_id
  INNER JOIN public.cluster_assignments ca ON ca.cluster_id = tc.cluster_id AND ca.crp_user_id = _crp_user_id
  GROUP BY EXTRACT(HOUR FROM i.created_at), EXTRACT(DOW FROM i.created_at)
  ORDER BY intervention_count DESC
$$;

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for clusters (CRPs can see their assigned clusters)
CREATE POLICY "CRPs can view their assigned clusters"
  ON public.clusters FOR SELECT
  TO authenticated
  USING (
    id IN (SELECT cluster_id FROM public.cluster_assignments WHERE crp_user_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin')
  );

-- RLS Policies for cluster_assignments
CREATE POLICY "CRPs can view their own assignments"
  ON public.cluster_assignments FOR SELECT
  TO authenticated
  USING (crp_user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- RLS Policies for teacher_clusters
CREATE POLICY "CRPs can view teacher clusters in their clusters"
  ON public.teacher_clusters FOR SELECT
  TO authenticated
  USING (
    cluster_id IN (SELECT cluster_id FROM public.cluster_assignments WHERE crp_user_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Teachers can view their own cluster assignment"
  ON public.teacher_clusters FOR SELECT
  TO authenticated
  USING (teacher_user_id = auth.uid());

-- Auto-assign 'teacher' role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'teacher');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created_role
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_role();