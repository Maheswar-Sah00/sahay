import { Lightbulb, HelpCircle, ChevronRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useState } from "react";

interface CoachFeedback {
  observation: string;
  impact: string;
  suggestion?: string;
}

interface CoachFeedbackCardProps {
  feedback: CoachFeedback;
}

export const CoachFeedbackCard = ({ feedback }: CoachFeedbackCardProps) => {
  const { t } = useLanguage();
  const [showDetails, setShowDetails] = useState(false);
  
  return (
    <div className="space-y-2 my-4 ml-12">
      {/* Coach's Note */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Lightbulb className="w-4 h-4 text-amber-600" />
          <span className="text-sm font-semibold text-amber-700">{t("rehearsal.coachNote")}</span>
        </div>
        <p className="text-sm text-foreground leading-relaxed">{feedback.observation}</p>
        {feedback.impact && (
          <p className="text-sm text-muted-foreground mt-1">{feedback.impact}</p>
        )}
      </div>

      {/* Next Step */}
      {feedback.suggestion && (
        <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-xl p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-pink-500 flex items-center justify-center flex-shrink-0">
            <HelpCircle className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-xs font-semibold text-pink-600 uppercase tracking-wide">
              {t("rehearsal.nextStep")}
            </span>
            <p className="text-sm text-foreground truncate">{feedback.suggestion}</p>
          </div>
          <button 
            onClick={() => setShowDetails(!showDetails)}
            className="text-sm font-medium text-primary hover:underline flex-shrink-0"
          >
            {t("rehearsal.view")}
          </button>
        </div>
      )}

      {/* Expanded details */}
      {showDetails && feedback.suggestion && (
        <div className="bg-card border border-border rounded-xl p-4 animate-fade-in">
          <p className="text-sm text-foreground">{feedback.suggestion}</p>
        </div>
      )}
    </div>
  );
};
