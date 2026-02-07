import { Share2, Users, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ShareSuccessPromptProps {
  onShare: () => Promise<boolean>;
  onDismiss: () => void;
}

export const ShareSuccessPrompt = ({ onShare, onDismiss }: ShareSuccessPromptProps) => {
  const [isSharing, setIsSharing] = useState(false);
  const [shared, setShared] = useState(false);
  const { t } = useLanguage();

  const handleShare = async () => {
    setIsSharing(true);
    const success = await onShare();
    if (success) {
      setShared(true);
    }
    setIsSharing(false);
  };

  if (shared) {
    return (
      <div className="flex items-center justify-center gap-2 py-3 text-sm text-green-600 animate-fade-in">
        <Check className="w-4 h-4" />
        <span>{t("share.shared")}</span>
      </div>
    );
  }

  return (
    <div className="bg-accent/5 rounded-lg p-3 border border-accent/20 animate-fade-in">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center">
          <Users className="w-3.5 h-3.5 text-accent" />
        </div>
        <span className="text-sm font-medium text-foreground">
          {t("share.helpOthers")}
        </span>
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        {t("share.sharePrompt")}
      </p>
      <div className="flex gap-2">
        <Button
          variant="default"
          size="sm"
          onClick={handleShare}
          disabled={isSharing}
          className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <Share2 className="w-3.5 h-3.5" />
          {isSharing ? t("share.sharing") : t("share.shareAnonymously")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDismiss}
          disabled={isSharing}
        >
          <X className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
};
