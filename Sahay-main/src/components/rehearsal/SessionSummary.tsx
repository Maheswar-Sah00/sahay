import { Button } from "@/components/ui/button";
import { CheckCircle2, Target, Sparkles, RotateCcw, ArrowLeft } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface Summary {
  overallAssessment: string;
  strengths: string[];
  growthAreas: string[];
  keyTakeaway: string;
  confidenceBoost: string;
}

interface SessionSummaryProps {
  summary: Summary;
  onNewSession: () => void;
  onBack: () => void;
}

export const SessionSummary = ({ summary, onNewSession, onBack }: SessionSummaryProps) => {
  const { t } = useLanguage();
  
  return (
    <div className="max-w-2xl mx-auto animate-fade-in overflow-hidden w-full" style={{ wordBreak: 'break-word' }}>
      <div className="text-center mb-6">
        <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="font-serif text-2xl text-foreground mb-2">{t("rehearsal.practiceComplete")}</h2>
        <p className="text-muted-foreground">{t("rehearsal.howYouDid")}</p>
      </div>

      <div className="space-y-4">
        {/* Overall Assessment */}
        <div className="bg-card border border-border rounded-xl p-5 overflow-hidden max-w-full">
          <p className="text-foreground leading-relaxed break-words whitespace-pre-wrap" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{summary.overallAssessment}</p>
        </div>

        {/* Strengths */}
        <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-5 overflow-hidden">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
            <h3 className="font-medium text-foreground">{t("rehearsal.whatYouDidWell")}</h3>
          </div>
          <ul className="space-y-2">
            {summary.strengths.map((strength, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground min-w-0">
                <span className="text-green-600 mt-1 flex-shrink-0">✓</span>
                <span className="break-words flex-1 min-w-0" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{strength}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Growth Areas */}
        <div className="bg-accent/5 border border-accent/20 rounded-xl p-5 overflow-hidden">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-5 h-5 text-accent flex-shrink-0" />
            <h3 className="font-medium text-foreground">{t("rehearsal.areasToGrow")}</h3>
          </div>
          <ul className="space-y-2">
            {summary.growthAreas.map((area, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground min-w-0">
                <span className="text-accent mt-1 flex-shrink-0">→</span>
                <span className="break-words flex-1 min-w-0" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{area}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Key Takeaway */}
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 overflow-hidden">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-primary flex-shrink-0" />
            <h3 className="font-medium text-foreground">{t("rehearsal.keyTakeaway")}</h3>
          </div>
          <p className="text-foreground font-medium break-words" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{summary.keyTakeaway}</p>
        </div>

        {/* Confidence Boost */}
        <div className="bg-gradient-to-br from-accent/10 to-primary/10 rounded-xl p-5 text-center overflow-hidden">
          <p className="text-foreground italic break-words" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>"{summary.confidenceBoost}"</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-6 w-full">
        <Button variant="outline" onClick={onBack} className="flex-1 min-w-0">
          <ArrowLeft className="w-4 h-4 mr-2 flex-shrink-0" />
          <span className="truncate">{t("rehearsal.backToDashboard")}</span>
        </Button>
        <Button onClick={onNewSession} className="flex-1 min-w-0">
          <RotateCcw className="w-4 h-4 mr-2 flex-shrink-0" />
          <span className="truncate">{t("rehearsal.practiceAnother")}</span>
        </Button>
      </div>
    </div>
  );
};
