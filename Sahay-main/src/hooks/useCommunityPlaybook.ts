import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface CommunityScript {
  id: string;
  situation_pattern: string;
  say_script: string;
  do_action: string;
  task_activity: string;
  grade_range: string | null;
  subject: string | null;
  times_used: number;
  total_ratings: number;
  success_count: number;
  success_rate: number | null;
}

export const useCommunityPlaybook = () => {
  const [communityScripts, setCommunityScripts] = useState<CommunityScript[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Extract meaningful search terms from a situation description
  const extractSearchTerms = (situation: string): string[] => {
    const stopWords = new Set([
      'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
      'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
      'should', 'may', 'might', 'can', 'to', 'of', 'in', 'for', 'on', 'with',
      'at', 'by', 'from', 'or', 'and', 'but', 'not', 'this', 'that', 'these',
      'those', 'it', 'its', 'my', 'your', 'his', 'her', 'their', 'our',
      'i', 'me', 'you', 'he', 'she', 'they', 'we', 'them', 'who', 'what',
      'when', 'where', 'how', 'why', 'which', 'very', 'too', 'also', 'just'
    ]);

    return situation
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3 && !stopWords.has(word))
      .slice(0, 5); // Top 5 meaningful words
  };

  // Find matching community scripts for a situation
  const findCommunityScripts = useCallback(async (
    situation: string,
    grade?: string,
    subject?: string
  ) => {
    const searchTerms = extractSearchTerms(situation);
    
    if (searchTerms.length === 0) {
      setCommunityScripts([]);
      return [];
    }

    setIsLoading(true);
    try {
      // Cast to any to bypass type checking for newly created function
      const { data, error } = await (supabase as any).rpc('find_community_scripts', {
        _search_terms: searchTerms,
        _grade: grade || null,
        _subject: subject || null,
      });

      if (error) throw error;

      const scripts = (data || []) as CommunityScript[];
      setCommunityScripts(scripts);
      return scripts;
    } catch (error) {
      console.error('Error fetching community scripts:', error);
      setCommunityScripts([]);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Contribute a successful intervention to the community
  const contributeScript = useCallback(async (
    situation: string,
    sayScript: string,
    doAction: string,
    taskActivity: string,
    grade?: string,
    subject?: string
  ) => {
    try {
      const { data, error } = await supabase
        .from('shared_scripts')
        .insert({
          situation_pattern: situation,
          say_script: sayScript,
          do_action: doAction,
          task_activity: taskActivity,
          grade_range: grade || null,
          subject: subject || null,
          times_used: 1,
          upvotes: 0,
        })
        .select('id')
        .single();

      if (error) throw error;
      return data.id;
    } catch (error) {
      console.error('Error contributing script:', error);
      return null;
    }
  }, []);

  // Rate a community script
  const rateScript = useCallback(async (
    scriptId: string,
    worked: boolean
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      // Cast to any to bypass type checking for newly created table
      const { error } = await (supabase as any)
        .from('community_script_ratings')
        .upsert({
          shared_script_id: scriptId,
          teacher_id: user.id,
          worked,
        }, {
          onConflict: 'shared_script_id,teacher_id',
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error rating script:', error);
      return false;
    }
  }, []);

  // Use a community script (increment usage via secure RPC)
  const useScript = useCallback(async (scriptId: string) => {
    try {
      // Use secure RPC function instead of direct UPDATE
      const { error } = await supabase.rpc('increment_script_usage', {
        script_id: scriptId
      });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error updating script usage:', error);
      return false;
    }
  }, []);

  const clearScripts = useCallback(() => {
    setCommunityScripts([]);
  }, []);

  return {
    communityScripts,
    isLoading,
    findCommunityScripts,
    contributeScript,
    rateScript,
    useScript,
    clearScripts,
  };
};
