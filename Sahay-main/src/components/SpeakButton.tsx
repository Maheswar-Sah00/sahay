import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Loader2, Play } from "lucide-react";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface SpeakButtonProps {
  text: string;
  size?: "sm" | "default" | "icon";
  variant?: "outline" | "ghost" | "secondary" | "audio";
  className?: string;
  showLabel?: boolean;
}

export const SpeakButton = ({ 
  text, 
  size = "icon", 
  variant = "ghost",
  className = "",
  showLabel = false
}: SpeakButtonProps) => {
  const { speak, stop, isPlaying, isLoading } = useTextToSpeech();
  const { t } = useLanguage();

  const handleClick = async () => {
    if (isPlaying) {
      stop();
      return;
    }

    try {
      await speak(text);
    } catch (error) {
      console.error("TTS error:", error);
      toast.error(t("tts.error"));
    }
  };

  // Audio variant - styled like reference design
  if (variant === "audio") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={isLoading || !text}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
          "bg-white/80 text-muted-foreground hover:bg-white hover:text-foreground shadow-sm",
          isPlaying && "bg-primary/10 text-primary",
          className
        )}
        title={isPlaying ? t("tts.stop") : t("tts.listen")}
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : isPlaying ? (
          <VolumeX className="w-3.5 h-3.5" />
        ) : (
          <Play className="w-3.5 h-3.5 fill-current" />
        )}
        <span>{isPlaying ? "Stop" : "Play Audio"}</span>
      </button>
    );
  }

  // Default button variant
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={handleClick}
      disabled={isLoading || !text}
      className={cn(showLabel && "gap-2", className)}
      title={isPlaying ? t("tts.stop") : t("tts.listen")}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : isPlaying ? (
        <VolumeX className="w-4 h-4" />
      ) : (
        <Volume2 className="w-4 h-4" />
      )}
      {showLabel && (
        <span className="text-xs">{isPlaying ? "Stop" : "Play"}</span>
      )}
    </Button>
  );
};
