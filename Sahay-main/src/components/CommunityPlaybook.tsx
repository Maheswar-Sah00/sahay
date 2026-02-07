import { Users, Star, TrendingUp, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { CommunityScript } from "@/hooks/useCommunityPlaybook";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

interface CommunityPlaybookProps {
  scripts: CommunityScript[];
  isLoading: boolean;
  onUseScript: (script: CommunityScript) => void;
}

export const CommunityPlaybook = ({ scripts, isLoading, onUseScript }: CommunityPlaybookProps) => {
  const [expanded, setExpanded] = useState(true);
  const { t } = useLanguage();

  if (isLoading) {
    return (
      <div className="bg-accent/5 rounded-lg p-3 border border-accent/20 animate-pulse">
        <div className="flex items-center gap-2 text-accent">
          <Users className="w-4 h-4" />
          <span className="text-sm font-medium">{t("community.findingPeerSolutions")}</span>
        </div>
      </div>
    );
  }

  if (scripts.length === 0) return null;

  return (
    <div className="bg-accent/5 rounded-lg border border-accent/20 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-3 hover:bg-accent/10 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center">
            <Users className="w-3.5 h-3.5 text-accent" />
          </div>
          <span className="text-sm font-medium text-foreground">
            {t("community.whatWorked")}
          </span>
          <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded-full">
            {scripts.length} {t("community.found")}
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <div className="px-3 pb-3 space-y-2">
          {scripts.map((script) => (
            <CommunityScriptCard
              key={script.id}
              script={script}
              onUse={() => onUseScript(script)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface CommunityScriptCardProps {
  script: CommunityScript;
  onUse: () => void;
}

const CommunityScriptCard = ({ script, onUse }: CommunityScriptCardProps) => {
  const [showDetails, setShowDetails] = useState(false);
  const successRate = script.success_rate || 0;
  const { t } = useLanguage();

  return (
    <div className="bg-card rounded-lg border border-border p-3 space-y-2">
      {/* Header with success rate */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-foreground line-clamp-2">
            <span className="text-muted-foreground">{t("community.similar")}: </span>
            {script.situation_pattern}
          </p>
        </div>
        <div className={cn(
          "flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium shrink-0",
          successRate >= 80 ? "bg-green-100 text-green-700" :
          successRate >= 60 ? "bg-amber-100 text-amber-700" :
          "bg-muted text-muted-foreground"
        )}>
          <TrendingUp className="w-3 h-3" />
          {successRate}% {t("community.success")}
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Star className="w-3 h-3" />
          {script.total_ratings} {t("community.ratings")}
        </span>
        <span>•</span>
        <span>{t("community.used")} {script.times_used}x</span>
        {script.grade_range && (
          <>
            <span>•</span>
            <span>{t("classCard.grade")} {script.grade_range}</span>
          </>
        )}
      </div>

      {/* Preview of script */}
      {showDetails && (
        <div className="space-y-2 pt-2 border-t border-border animate-fade-in">
          <div className="bg-say-this/10 rounded p-2 text-sm">
            <span className="text-say-this font-medium text-xs">{t("intervention.sayThis")}: </span>
            <span className="text-foreground">"{script.say_script}"</span>
          </div>
          <div className="bg-do-this/10 rounded p-2 text-sm">
            <span className="text-do-this font-medium text-xs">{t("intervention.doThis")}: </span>
            <span className="text-foreground">{script.do_action}</span>
          </div>
          <div className="bg-give-this/10 rounded p-2 text-sm">
            <span className="text-give-this font-medium text-xs">{t("intervention.giveThis")}: </span>
            <span className="text-foreground">{script.task_activity}</span>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs h-7"
        >
          {showDetails ? t("community.hide") : t("community.preview")}
        </Button>
        <Button
          variant="default"
          size="sm"
          onClick={onUse}
          className="text-xs h-7 gap-1 bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <Sparkles className="w-3 h-3" />
          {t("community.useThis")}
        </Button>
      </div>
    </div>
  );
};
