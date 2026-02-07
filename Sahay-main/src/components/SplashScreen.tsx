import { useEffect, useState } from "react";
import sahayLogo from "@/assets/sahay-logo.png";
import { useLanguage } from "@/contexts/LanguageContext";

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const { t } = useLanguage();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 200);
          return 100;
        }
        return prev + 2;
      });
    }, 30);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-white via-primary/5 to-primary/10">
      {/* Subtle gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-primary/10 rounded-full blur-3xl" />

      {/* Logo container - using full logo image without any box - BIGGER */}
      <div className="relative flex flex-col items-center gap-6 z-10">
        {/* Full logo - includes name, no box needed */}
        <img
          src={sahayLogo}
          alt="Sahay"
          className="h-64 w-auto object-contain"
        />

        {/* Tagline */}
        <p className="text-muted-foreground text-lg">
          Support in the moment that matters
        </p>
      </div>

      {/* Loading section at bottom */}
      <div className="absolute bottom-16 left-0 right-0 px-16">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-primary tracking-widest uppercase">
            {t("common.loading")}
          </span>
          <span className="text-sm text-muted-foreground">
            v1.0
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-primary/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
