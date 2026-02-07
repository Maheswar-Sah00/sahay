import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface InterventionRecord {
  id: string;
  situation: string;
  say_script: string;
  do_action: string;
  task_activity: string;
  worked: boolean | null;
  created_at: string;
  class_id: string | null;
}

export const useInterventionHistory = () => {
  const saveIntervention = useCallback(
    async (params: {
      classId: string | null;
      situation: string;
      say: string;
      do: string;
      task: string;
    }): Promise<string | null> => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        console.warn("No authenticated user, skipping intervention save");
        return null;
      }

      const { data, error } = await supabase
        .from("interventions")
        .insert({
          teacher_id: user.id,
          class_id: params.classId,
          situation: params.situation,
          say_script: params.say,
          do_action: params.do,
          task_activity: params.task,
        })
        .select("id")
        .single();

      if (error) {
        console.error("Failed to save intervention:", error);
        return null;
      }

      return data.id;
    },
    []
  );

  const rateIntervention = useCallback(
    async (interventionId: string, worked: boolean) => {
      const { error } = await supabase
        .from("interventions")
        .update({ worked })
        .eq("id", interventionId);

      if (error) {
        console.error("Failed to rate intervention:", error);
        toast.error("Couldn't save your feedback");
        return false;
      }

      toast.success(worked ? "Glad it helped!" : "Thanks – we'll learn from this");
      return true;
    },
    []
  );

  return { saveIntervention, rateIntervention };
};
