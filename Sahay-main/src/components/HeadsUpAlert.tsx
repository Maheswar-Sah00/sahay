import { useState } from "react";
import { AlertTriangle, ChevronDown, ChevronUp, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

interface HeadsUpAlertProps {
  message: string;
  confidence: "high" | "medium";
  preventiveScript: {
    say: string;
    do: string;
    task: string;
  };
  occurrences: number;
  onDismiss: () => void;
}

export function HeadsUpAlert({
  message,
  confidence,
  preventiveScript,
  occurrences,
  onDismiss,
}: HeadsUpAlertProps) {
  const [expanded, setExpanded] = useState(false);
  const { t } = useLanguage();

  return (
    <Card
      className={cn(
        "relative overflow-hidden border-2 transition-all duration-300",
        confidence === "high"
          ? "border-amber-500/50 bg-amber-500/5"
          : "border-amber-400/30 bg-amber-400/5"
      )}
    >
      {/* Subtle gradient accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 to-orange-500" />

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center",
              confidence === "high"
                ? "bg-amber-500/20 text-amber-600"
                : "bg-amber-400/20 text-amber-500"
            )}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-foreground text-sm">
                {t("headsUp.title")}
              </span>
              <span
                className={cn(
                  "text-xs px-2 py-0.5 rounded-full",
                  confidence === "high"
                    ? "bg-amber-500/20 text-amber-700"
                    : "bg-amber-400/20 text-amber-600"
                )}
              >
                {occurrences}x {t("headsUp.pattern")}
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {message}
            </p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="flex-shrink-0 h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={onDismiss}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Expand/Collapse Button */}
        <Button
          variant="ghost"
          size="sm"
          className="w-full mt-3 text-amber-600 hover:text-amber-700 hover:bg-amber-500/10"
          onClick={() => setExpanded(!expanded)}
        >
          <Sparkles className="w-4 h-4 mr-2" />
          {expanded ? t("headsUp.hideScript") : t("headsUp.showScript")}
          {expanded ? (
            <ChevronUp className="w-4 h-4 ml-2" />
          ) : (
            <ChevronDown className="w-4 h-4 ml-2" />
          )}
        </Button>

        {/* Expanded Preventive Script */}
        {expanded && (
          <div className="mt-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
            {/* SAY */}
            <div className="bg-background rounded-lg p-3 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-medium text-accent uppercase tracking-wide">
                  {t("headsUp.sayThis")}
                </span>
              </div>
              <p className="text-sm text-foreground italic">
                "{preventiveScript.say}"
              </p>
            </div>

            {/* DO */}
            <div className="bg-background rounded-lg p-3 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-medium text-blue-600 uppercase tracking-wide">
                  {t("headsUp.doThis")}
                </span>
              </div>
              <p className="text-sm text-foreground">
                {preventiveScript.do}
              </p>
            </div>

            {/* TASK */}
            <div className="bg-background rounded-lg p-3 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-medium text-emerald-600 uppercase tracking-wide">
                  {t("headsUp.quickTask")}
                </span>
              </div>
              <p className="text-sm text-foreground">
                {preventiveScript.task}
              </p>
            </div>

            <p className="text-xs text-muted-foreground text-center pt-2">
              {t("headsUp.preventionNote")}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
