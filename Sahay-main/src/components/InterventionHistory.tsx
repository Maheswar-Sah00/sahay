import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Clock, RotateCcw, RefreshCw, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { format, isToday, isYesterday, parseISO } from "date-fns";
import { useLanguage } from "@/contexts/LanguageContext";

interface InterventionRecord {
  id: string;
  situation: string;
  say_script: string;
  do_action: string;
  task_activity: string;
  worked: boolean | null;
  created_at: string;
  class_id: string | null;
  classes?: {
    class_name: string;
    grade: string;
    subject: string;
  } | null;
}

interface InterventionHistoryProps {
  onReuse: (intervention: {
    situation: string;
    say: string;
    do: string;
    task: string;
  }) => void;
}

interface GroupedInterventions {
  label: string;
  interventions: InterventionRecord[];
}

export const InterventionHistory = ({ onReuse }: InterventionHistoryProps) => {
  const [interventions, setInterventions] = useState<InterventionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const { t } = useLanguage();

  useEffect(() => {
    fetchInterventions();
  }, []);

  const fetchInterventions = async () => {
    try {
      const { data, error } = await supabase
        .from("interventions")
        .select(`
          id,
          situation,
          say_script,
          do_action,
          task_activity,
          worked,
          created_at,
          class_id,
          classes (
            class_name,
            grade,
            subject
          )
        `)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      setInterventions(data || []);
    } catch (error) {
      console.error("Failed to fetch interventions:", error);
      toast.error("Couldn't load history");
    } finally {
      setLoading(false);
    }
  };

  const handleReuse = (intervention: InterventionRecord) => {
    onReuse({
      situation: intervention.situation,
      say: intervention.say_script,
      do: intervention.do_action,
      task: intervention.task_activity,
    });
    toast.success(t("history.scriptLoaded"));
  };

  // Get unique class names for filter
  const classFilters = useMemo(() => {
    const classes = new Set<string>();
    interventions.forEach((i) => {
      // If class_name exists, use it. If not, we could have an "Unassigned" bucket or just skip.
      // Let's include "Unassigned" if pertinent, but usually for filters we just show valid classes.
      if (i.classes?.class_name) {
        classes.add(i.classes.class_name);
      }
    });
    return Array.from(classes).sort();
  }, [interventions]);

  // Filter and then Group by Date
  const groupedInterventions = useMemo(() => {
    const groups: GroupedInterventions[] = [];
    const dateMap = new Map<string, InterventionRecord[]>();

    // 1. Filter
    const filtered = activeFilter === "ALL"
      ? interventions
      : interventions.filter(i => i.classes?.class_name === activeFilter);

    // 2. Group by Date
    filtered.forEach((intervention) => {
      const date = parseISO(intervention.created_at);
      let label: string;

      if (isToday(date)) {
        label = "TODAY";
      } else if (isYesterday(date)) {
        label = "YESTERDAY";
      } else {
        label = format(date, "MMM d");
      }

      if (!dateMap.has(label)) {
        dateMap.set(label, []);
      }
      dateMap.get(label)!.push(intervention);
    });

    dateMap.forEach((interventions, label) => {
      groups.push({ label, interventions });
    });

    return groups;
  }, [interventions, activeFilter]);

  const formatTime = (dateString: string) => {
    return format(parseISO(dateString), "h:mma").toUpperCase();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-pulse text-muted-foreground">{t("history.loadingHistory")}</div>
      </div>
    );
  }

  if (interventions.length === 0) {
    return (
      <div className="bg-card rounded-2xl border border-dashed border-border p-12 text-center">
        <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
          <Clock className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">{t("history.noHistoryYet")}</h3>
        <p className="text-muted-foreground text-sm max-w-xs mx-auto">
          {t("history.noHistoryDesc")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">{t("nav.history")}</h2>
      </div>

      {/* Filter Chips - Horizontal Scroll */}
      <div className="flex overflow-x-auto pb-2 -mx-1 px-1 gap-2 no-scrollbar">
        <button
          onClick={() => setActiveFilter("ALL")}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeFilter === "ALL"
              ? "bg-primary text-primary-foreground shadow-md"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
        >
          {t("history.all")}
        </button>
        {classFilters.map((className) => (
          <button
            key={className}
            onClick={() => setActiveFilter(className)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeFilter === className
                ? "bg-primary text-primary-foreground shadow-md"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
          >
            {className}
          </button>
        ))}
      </div>

      {groupedInterventions.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          {t("history.noMatch")}
        </div>
      ) : (
        /* Grouped interventions */
        groupedInterventions.map((group) => (
          <div key={group.label} className="space-y-3">
            {/* Date header */}
            <h3 className="text-xs font-bold text-muted-foreground tracking-wider uppercase">
              {group.label}
            </h3>

            {/* Intervention cards */}
            {group.interventions.map((intervention) => (
              <div
                key={intervention.id}
                className="bg-card rounded-2xl border border-border p-4 hover:border-primary/30 transition-all"
              >
                {/* Top row - Status badge and time */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {/* Status badge */}
                    {intervention.worked === true && (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                        {t("history.worked")}
                      </span>
                    )}
                    {intervention.worked === false && (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-600">
                        {t("history.didntWork")}
                      </span>
                    )}
                    {intervention.worked === null && (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-muted text-muted-foreground">
                        {t("history.notRated")}
                      </span>
                    )}
                    {/* Time */}
                    <span className="text-xs text-muted-foreground font-medium">
                      {formatTime(intervention.created_at)}
                    </span>
                  </div>
                </div>

                {/* Situation title */}
                <div className="mb-3">
                  <h4 className="font-semibold text-foreground">
                    {intervention.situation}
                  </h4>
                  {intervention.classes?.class_name && (
                    <span className="text-xs text-muted-foreground">
                      {intervention.classes.class_name}
                    </span>
                  )}
                </div>

                {/* Script card */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl p-4 border border-blue-200/50 mb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 rounded-md bg-blue-500 flex items-center justify-center">
                      <MessageCircle className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className="text-xs font-bold text-blue-700 uppercase tracking-wide">{t("history.script")}</span>
                  </div>
                  <p className="text-foreground text-sm leading-relaxed">
                    "{intervention.say_script}"
                  </p>
                </div>

                {/* Action button */}
                <button
                  onClick={() => handleReuse(intervention)}
                  className={`w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${intervention.worked === true
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : intervention.worked === false
                        ? "bg-muted text-muted-foreground hover:bg-muted/80"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                >
                  {intervention.worked === true ? (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      {t("history.reuseStrategy")}
                    </>
                  ) : intervention.worked === false ? (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      {t("history.tryAgain")}
                    </>
                  ) : (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      {t("history.reuse")}
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        ))
      )}

      {/* End of history */}
      {groupedInterventions.length > 0 && (
        <div className="text-center py-6">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            {t("history.endOfHistory")}
          </p>
        </div>
      )}
    </div>
  );
};
