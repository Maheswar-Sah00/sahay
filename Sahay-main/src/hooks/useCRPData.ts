import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface ClusterStats {
  cluster_id: string;
  cluster_name: string;
  total_interventions: number;
  successful_interventions: number;
  failed_interventions: number;
  unrated_interventions: number;
  success_rate: number;
  teacher_count: number;
}

export interface CommonStruggle {
  grade: string | null;
  subject: string | null;
  situation_pattern: string;
  occurrence_count: number;
  success_rate: number | null;
}

export interface TimePattern {
  hour_of_day: number;
  day_of_week: number;
  intervention_count: number;
}

export interface UserRole {
  role: "teacher" | "crp" | "admin";
}

export const useCRPData = () => {
  const [isCRP, setIsCRP] = useState(false);
  const [loading, setLoading] = useState(true);
  const [clusterStats, setClusterStats] = useState<ClusterStats[]>([]);
  const [commonStruggles, setCommonStruggles] = useState<CommonStruggle[]>([]);
  const [timePatterns, setTimePatterns] = useState<TimePattern[]>([]);

  const checkUserRole = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsCRP(false);
        return false;
      }

      const { data: roles, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);

      if (error) {
        console.error("Error checking user role:", error);
        setIsCRP(false);
        return false;
      }

      const hasCRPRole = roles?.some((r) => r.role === "crp" || r.role === "admin");
      setIsCRP(!!hasCRPRole);
      return !!hasCRPRole;
    } catch (error) {
      console.error("Error checking user role:", error);
      setIsCRP(false);
      return false;
    }
  }, []);

  const fetchClusterStats = useCallback(async () => {
    try {
      const { data, error } = await supabase.rpc("get_cluster_intervention_stats");

      if (error) {
        console.error("Error fetching cluster stats:", error);
        return;
      }

      setClusterStats(data || []);
    } catch (error) {
      console.error("Error fetching cluster stats:", error);
    }
  }, []);

  const fetchCommonStruggles = useCallback(async () => {
    try {
      const { data, error } = await supabase.rpc("get_cluster_common_struggles");

      if (error) {
        console.error("Error fetching common struggles:", error);
        return;
      }

      setCommonStruggles(data || []);
    } catch (error) {
      console.error("Error fetching common struggles:", error);
    }
  }, []);

  const fetchTimePatterns = useCallback(async () => {
    try {
      const { data, error } = await supabase.rpc("get_cluster_time_patterns");

      if (error) {
        console.error("Error fetching time patterns:", error);
        return;
      }

      setTimePatterns(data || []);
    } catch (error) {
      console.error("Error fetching time patterns:", error);
    }
  }, []);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    const hasCRPRole = await checkUserRole();
    
    if (hasCRPRole) {
      await Promise.all([
        fetchClusterStats(),
        fetchCommonStruggles(),
        fetchTimePatterns(),
      ]);
    }
    
    setLoading(false);
  }, [checkUserRole, fetchClusterStats, fetchCommonStruggles, fetchTimePatterns]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  return {
    isCRP,
    loading,
    clusterStats,
    commonStruggles,
    timePatterns,
    refetch: fetchAllData,
  };
};
