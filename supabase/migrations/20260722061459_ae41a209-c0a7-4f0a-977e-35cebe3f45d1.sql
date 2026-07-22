
CREATE TYPE public.skill_status AS ENUM ('PREFERRED', 'LEARNING');
CREATE TYPE public.difficulty_level AS ENUM ('BASIC', 'INTERMEDIATE', 'ADVANCED');

CREATE TABLE public.user_skills (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  years_experience NUMERIC(4,1) NOT NULL DEFAULT 0,
  status public.skill_status NOT NULL DEFAULT 'PREFERRED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, skill_name)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_skills TO authenticated;
GRANT ALL ON public.user_skills TO service_role;
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own user_skills" ON public.user_skills FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.test_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  difficulty public.difficulty_level NOT NULL DEFAULT 'BASIC',
  total_questions INT NOT NULL,
  correct_answers INT NOT NULL,
  score_percentage NUMERIC(5,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.test_results TO authenticated;
GRANT ALL ON public.test_results TO service_role;
ALTER TABLE public.test_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own test_results" ON public.test_results FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.job_view_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  job_title TEXT NOT NULL,
  company TEXT NOT NULL,
  platform TEXT NOT NULL,
  application_link TEXT,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_view_logs TO authenticated;
GRANT ALL ON public.job_view_logs TO service_role;
ALTER TABLE public.job_view_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own job_view_logs" ON public.job_view_logs FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
