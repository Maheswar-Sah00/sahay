import { ThumbsUp, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

interface InterventionFeedbackProps {
  onRate: (worked: boolean) => Promise<boolean>;
}

export const InterventionFeedback = ({ onRate }: InterventionFeedbackProps) => {
  const [rated, setRated] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useLanguage();

  const handleRate = async (worked: boolean) => {
    if (rated !== null || isSubmitting) return;

    setIsSubmitting(true);
    const success = await onRate(worked);
    if (success) {
      setRated(worked);
    }
    setIsSubmitting(false);
  };

  if (rated !== null) {
    return (
      <div className="flex items-center justify-center gap-2 py-3 text-sm text-muted-foreground">
        <span>{t("feedback.thanks")}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-4 py-3">
      <span className="text-sm text-muted-foreground">{t("feedback.didThisHelp")}</span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleRate(true)}
          disabled={isSubmitting}
          className="gap-2 hover:bg-green-50 hover:border-green-300 hover:text-green-700"
        >
          <ThumbsUp className="w-4 h-4" />
          {t("common.yes")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleRate(false)}
          disabled={isSubmitting}
          className="gap-2 hover:bg-red-50 hover:border-red-300 hover:text-red-700"
        >
          <ThumbsDown className="w-4 h-4" />
          {t("common.no")}
        </Button>
      </div>
    </div>
  );
};
