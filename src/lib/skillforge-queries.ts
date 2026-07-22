import { supabase } from "@/integrations/supabase/client";
import { queryOptions } from "@tanstack/react-query";

export type UserSkill = {
  id: string;
  user_id: string;
  skill_name: string;
  years_experience: number;
  status: "PREFERRED" | "LEARNING";
  created_at: string;
};

export type TestResult = {
  id: string;
  user_id: string;
  skill_name: string;
  difficulty: "BASIC" | "INTERMEDIATE" | "ADVANCED";
  total_questions: number;
  correct_answers: number;
  score_percentage: number;
  created_at: string;
};

export type JobViewLog = {
  id: string;
  user_id: string;
  job_title: string;
  company: string;
  platform: string;
  application_link: string | null;
  viewed_at: string;
};

export const skillsQueryOptions = queryOptions({
  queryKey: ["user_skills"],
  queryFn: async (): Promise<UserSkill[]> => {
    const { data, error } = await supabase
      .from("user_skills")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) throw error;
    return (data ?? []) as UserSkill[];
  },
});

export const testResultsQueryOptions = queryOptions({
  queryKey: ["test_results"],
  queryFn: async (): Promise<TestResult[]> => {
    const { data, error } = await supabase
      .from("test_results")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as TestResult[];
  },
});

export const jobLogsQueryOptions = queryOptions({
  queryKey: ["job_view_logs"],
  queryFn: async (): Promise<JobViewLog[]> => {
    const { data, error } = await supabase
      .from("job_view_logs")
      .select("*")
      .order("viewed_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as JobViewLog[];
  },
});
