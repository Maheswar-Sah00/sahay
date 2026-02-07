-- =============================================
-- INTERVENTION HISTORY & CROWD-SOURCED SCRIPTS
-- =============================================

-- Store every intervention generated for a teacher
CREATE TABLE public.interventions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  teacher_id UUID NOT NULL,
  class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
  situation TEXT NOT NULL,
  say_script TEXT NOT NULL,
  do_action TEXT NOT NULL,
  task_activity TEXT NOT NULL,
  worked BOOLEAN DEFAULT NULL, -- null = not rated, true = worked, false = didn't work
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Index for fast teacher history lookups
CREATE INDEX idx_interventions_teacher ON public.interventions(teacher_id, created_at DESC);

-- Crowd-sourced scripts: anonymized successful interventions
CREATE TABLE public.shared_scripts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  situation_pattern TEXT NOT NULL, -- e.g., "class too loud", "student argument"
  grade_range TEXT, -- e.g., "1-5", "6-8", "9-12"
  subject TEXT,
  say_script TEXT NOT NULL,
  do_action TEXT NOT NULL,
  task_activity TEXT NOT NULL,
  upvotes INTEGER DEFAULT 0,
  times_used INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Index for pattern matching
CREATE INDEX idx_shared_scripts_pattern ON public.shared_scripts(situation_pattern, grade_range);

-- Offline cache: pre-computed interventions for common scenarios
CREATE TABLE public.offline_cache (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scenario_key TEXT NOT NULL UNIQUE, -- e.g., "loud_class_grade_6_math"
  situation TEXT NOT NULL,
  grade TEXT,
  subject TEXT,
  say_script TEXT NOT NULL,
  do_action TEXT NOT NULL,
  task_activity TEXT NOT NULL,
  language TEXT DEFAULT 'en',
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.interventions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_scripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offline_cache ENABLE ROW LEVEL SECURITY;

-- Interventions: teachers can only see their own
CREATE POLICY "Teachers can view their own interventions" 
ON public.interventions FOR SELECT USING (auth.uid() = teacher_id);

CREATE POLICY "Teachers can create their own interventions" 
ON public.interventions FOR INSERT WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Teachers can update their own interventions" 
ON public.interventions FOR UPDATE USING (auth.uid() = teacher_id);

-- Shared scripts: everyone can read, system manages writes
CREATE POLICY "Anyone can view shared scripts" 
ON public.shared_scripts FOR SELECT USING (true);

-- Offline cache: everyone can read for caching
CREATE POLICY "Anyone can view offline cache" 
ON public.offline_cache FOR SELECT USING (true);