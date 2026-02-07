import { Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface QuickActionChipsProps {
  onSelect: (action: string) => void;
  disabled?: boolean;
  scenario?: {
    challenge: string;
    subject: string;
  };
}

// Map common scenario keywords to context-specific quick actions
const getContextualActions = (challenge: string, subject: string, t: (key: string) => string) => {
  const lowerChallenge = challenge.toLowerCase();
  
  // Detect scenario type and return relevant actions
  if (lowerChallenge.includes("fight") || lowerChallenge.includes("argument") || lowerChallenge.includes("conflict")) {
    return [
      { key: "separate", label: t("rehearsal.quickActions.separateStudents") },
      { key: "calmVoice", label: t("rehearsal.quickActions.calmVoice") },
      { key: "askWhatHappened", label: t("rehearsal.quickActions.askWhatHappened"), hasSparkle: true },
    ];
  }
  
  if (lowerChallenge.includes("loud") || lowerChallenge.includes("noisy") || lowerChallenge.includes("noise")) {
    return [
      { key: "signalAttention", label: t("rehearsal.quickActions.signalAttention") },
      { key: "waitSilence", label: t("rehearsal.quickActions.waitSilence") },
      { key: "acknowledgeEnergy", label: t("rehearsal.quickActions.acknowledgeEnergy"), hasSparkle: true },
    ];
  }
  
  if (lowerChallenge.includes("distract") || lowerChallenge.includes("off-task") || lowerChallenge.includes("phone")) {
    return [
      { key: "proximityMove", label: t("rehearsal.quickActions.proximityMove") },
      { key: "redirectTask", label: t("rehearsal.quickActions.redirectTask") },
      { key: "checkIn", label: t("rehearsal.quickActions.checkIn"), hasSparkle: true },
    ];
  }
  
  if (lowerChallenge.includes("crying") || lowerChallenge.includes("upset") || lowerChallenge.includes("emotional")) {
    return [
      { key: "validateFeelings", label: t("rehearsal.quickActions.validateFeelings") },
      { key: "offerSpace", label: t("rehearsal.quickActions.offerSpace") },
      { key: "askWhatHappened", label: t("rehearsal.quickActions.askWhatHappened"), hasSparkle: true },
    ];
  }
  
  if (lowerChallenge.includes("refuse") || lowerChallenge.includes("won't") || lowerChallenge.includes("defiant")) {
    return [
      { key: "offerChoice", label: t("rehearsal.quickActions.offerChoice") },
      { key: "setBoundary", label: t("rehearsal.quickActions.setBoundary") },
      { key: "understandWhy", label: t("rehearsal.quickActions.understandWhy"), hasSparkle: true },
    ];
  }
  
  // Default actions for general situations
  return [
    { key: "validateFeelings", label: t("rehearsal.quickActions.validateFeelings") },
    { key: "setBoundary", label: t("rehearsal.quickActions.setBoundary") },
    { key: "askWhatHappened", label: t("rehearsal.quickActions.askWhatHappened"), hasSparkle: true },
  ];
};

export const QuickActionChips = ({ onSelect, disabled, scenario }: QuickActionChipsProps) => {
  const { t } = useLanguage();
  
  const actions = getContextualActions(
    scenario?.challenge || "", 
    scenario?.subject || "",
    t
  );

  return (
    <div className="flex flex-wrap gap-2 mb-3">
      {actions.map((action) => (
        <button
          key={action.key}
          onClick={() => onSelect(action.label)}
          disabled={disabled}
          className={`
            inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium
            border border-border bg-background hover:bg-muted transition-colors
            disabled:opacity-50 disabled:cursor-not-allowed
            ${action.hasSparkle ? 'border-primary/30 text-primary' : 'text-foreground'}
          `}
        >
          {action.hasSparkle && <Sparkles className="w-3.5 h-3.5" />}
          {action.label}
        </button>
      ))}
    </div>
  );
};
