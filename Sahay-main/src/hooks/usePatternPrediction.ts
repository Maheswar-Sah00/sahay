import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface PatternAlert {
  type: "time" | "subject" | "combined";
  message: string;
  confidence: "high" | "medium";
  preventiveScript: {
    say: string;
    do: string;
    task: string;
  };
  context: {
    hour?: number;
    dayOfWeek?: number;
    grade?: string;
    subject?: string;
    occurrences: number;
  };
}

interface InterventionPattern {
  hour: number;
  dayOfWeek: number;
  grade: string | null;
  subject: string | null;
  count: number;
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Pre-computed preventive scripts based on common patterns
const PREVENTIVE_SCRIPTS = {
  morning: {
    say: "Before we begin, everyone take three deep breaths with me. In... out. Good. Now, eyes on me.",
    do: "Stand at the front center, make eye contact with potential disruptors, and speak slowly",
    task: "Write today's learning goal in your notebook. You have 30 seconds.",
  },
  postLunch: {
    say: "I know we're all a bit sleepy after lunch. Let's wake up our brains with a quick stretch.",
    do: "Lead a 30-second standing stretch, then transition directly into a hands-on activity",
    task: "Stand up, touch your toes twice, then sit and draw what you ate for lunch in 1 minute.",
  },
  endOfDay: {
    say: "We have 20 minutes of focused work left. Show me you can finish strong.",
    do: "Move to stand near the back of the room to maintain presence across all students",
    task: "Complete these 3 problems silently. First 5 finishers become tomorrow's helpers.",
  },
  math: {
    say: "This is a tricky concept, but I've seen you solve harder things. Let's break it into tiny steps.",
    do: "Draw a large visual on the board before explaining anything verbally",
    task: "On your slate, show me the first step only. Don't solve the whole thing yet.",
  },
  mondayStart: {
    say: "Welcome back. I missed seeing you learn. Let's start with something interesting.",
    do: "Begin with a 2-minute story or real-world connection before academic content",
    task: "Write one thing you did this weekend. We'll share two stories before we start.",
  },
  general: {
    say: "I need everyone's attention in 3... 2... 1. Thank you.",
    do: "Use a calm countdown, then wait silently with eye contact until all eyes are on you",
    task: "Clear your desk. Only your notebook and pencil. We're starting something new.",
  },
};

function getPreventiveScript(hour: number, dayOfWeek: number, subject?: string | null) {
  // Monday morning
  if (dayOfWeek === 1 && hour >= 8 && hour <= 10) {
    return PREVENTIVE_SCRIPTS.mondayStart;
  }
  // Post-lunch slump (12-2 PM)
  if (hour >= 12 && hour <= 14) {
    return PREVENTIVE_SCRIPTS.postLunch;
  }
  // End of day (after 2 PM)
  if (hour >= 14) {
    return PREVENTIVE_SCRIPTS.endOfDay;
  }
  // Math-specific
  if (subject?.toLowerCase().includes("math")) {
    return PREVENTIVE_SCRIPTS.math;
  }
  // Morning start
  if (hour >= 8 && hour <= 10) {
    return PREVENTIVE_SCRIPTS.morning;
  }
  return PREVENTIVE_SCRIPTS.general;
}

export function usePatternPrediction() {
  const [alert, setAlert] = useState<PatternAlert | null>(null);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    analyzePatterns();
  }, []);

  const analyzePatterns = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // Fetch teacher's interventions with class info
      const { data: interventions, error } = await supabase
        .from("interventions")
        .select(`
          id,
          created_at,
          worked,
          class_id,
          classes (
            grade,
            subject
          )
        `)
        .eq("teacher_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error || !interventions || interventions.length < 3) {
        // Not enough data for patterns
        setLoading(false);
        return;
      }

      // Analyze patterns
      const patterns: InterventionPattern[] = [];
      const patternMap = new Map<string, InterventionPattern>();

      interventions.forEach((intervention) => {
        const date = new Date(intervention.created_at);
        const hour = date.getHours();
        const dayOfWeek = date.getDay();
        const classInfo = intervention.classes as { grade: string; subject: string } | null;
        const grade = classInfo?.grade || null;
        const subject = classInfo?.subject || null;

        // Create pattern key
        const key = `${hour}-${dayOfWeek}-${grade}-${subject}`;
        
        if (patternMap.has(key)) {
          patternMap.get(key)!.count++;
        } else {
          patternMap.set(key, { hour, dayOfWeek, grade, subject, count: 1 });
        }
      });

      patterns.push(...patternMap.values());

      // Sort by count to find strongest patterns
      patterns.sort((a, b) => b.count - a.count);

      // Check if current time matches any pattern
      const now = new Date();
      const currentHour = now.getHours();
      const currentDay = now.getDay();

      // Find matching pattern (allow ±1 hour flexibility)
      const matchingPattern = patterns.find((p) => {
        const hourMatch = Math.abs(p.hour - currentHour) <= 1;
        const dayMatch = p.dayOfWeek === currentDay;
        return hourMatch && dayMatch && p.count >= 2; // At least 2 occurrences
      });

      if (matchingPattern) {
        const confidence = matchingPattern.count >= 4 ? "high" : "medium";
        const timeStr = matchingPattern.hour <= 11 
          ? `${matchingPattern.hour} AM` 
          : matchingPattern.hour === 12 
            ? "12 PM" 
            : `${matchingPattern.hour - 12} PM`;
        
        const subjectStr = matchingPattern.subject 
          ? `${matchingPattern.grade} ${matchingPattern.subject}` 
          : matchingPattern.grade 
            ? `Grade ${matchingPattern.grade}` 
            : "";

        let message = `${DAY_NAMES[matchingPattern.dayOfWeek]}s around ${timeStr}`;
        if (subjectStr) {
          message += ` with ${subjectStr}`;
        }
        message += ` often need support.`;

        setAlert({
          type: matchingPattern.subject ? "combined" : "time",
          message,
          confidence,
          preventiveScript: getPreventiveScript(
            matchingPattern.hour,
            matchingPattern.dayOfWeek,
            matchingPattern.subject
          ),
          context: {
            hour: matchingPattern.hour,
            dayOfWeek: matchingPattern.dayOfWeek,
            grade: matchingPattern.grade || undefined,
            subject: matchingPattern.subject || undefined,
            occurrences: matchingPattern.count,
          },
        });
      }
    } catch (err) {
      console.error("Error analyzing patterns:", err);
    } finally {
      setLoading(false);
    }
  };

  const dismissAlert = () => {
    setDismissed(true);
  };

  const refreshPatterns = () => {
    setDismissed(false);
    setLoading(true);
    analyzePatterns();
  };

  return {
    alert: dismissed ? null : alert,
    loading,
    dismissAlert,
    refreshPatterns,
  };
}
