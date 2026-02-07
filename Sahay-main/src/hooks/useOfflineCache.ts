import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface CachedIntervention {
  scenario_key: string;
  situation: string;
  grade: string | null;
  subject: string | null;
  say_script: string;
  do_action: string;
  task_activity: string;
}

const CACHE_KEY = "offline_interventions";

export const useOfflineCache = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [localCache, setLocalCache] = useState<CachedIntervention[]>([]);

  // Sync online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CACHE_KEY);
      if (stored) {
        setLocalCache(JSON.parse(stored));
      }
    } catch (e) {
      console.warn("Failed to load offline cache:", e);
    }
  }, []);

  // Fetch and cache when online
  const refreshCache = useCallback(async () => {
    if (!navigator.onLine) return;

    const { data, error } = await supabase
      .from("offline_cache")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(50);

    if (error) {
      console.error("Failed to fetch offline cache:", error);
      return;
    }

    if (data) {
      setLocalCache(data);
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      console.log(`Cached ${data.length} offline interventions`);
    }
  }, []);

  // Auto-refresh on mount if online
  useEffect(() => {
    if (isOnline) {
      refreshCache();
    }
  }, [isOnline, refreshCache]);

  // Find a cached intervention matching a scenario
  const findCached = useCallback(
    (situation: string, grade?: string, subject?: string): CachedIntervention | null => {
      const situationLower = situation.toLowerCase();

      // Simple keyword matching – could be enhanced with fuzzy matching
      const match = localCache.find((item) => {
        const matchesSituation = situationLower.includes(item.situation.toLowerCase()) ||
          item.situation.toLowerCase().includes(situationLower);
        const matchesGrade = !grade || !item.grade || item.grade === grade;
        const matchesSubject = !subject || !item.subject || 
          item.subject.toLowerCase() === subject.toLowerCase();

        return matchesSituation && matchesGrade && matchesSubject;
      });

      return match || null;
    },
    [localCache]
  );

  return { isOnline, localCache, refreshCache, findCached };
};
