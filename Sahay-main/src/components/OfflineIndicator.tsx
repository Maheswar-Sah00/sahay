import { WifiOff } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface OfflineIndicatorProps {
  isOnline: boolean;
  cachedCount: number;
}

export const OfflineIndicator = ({ isOnline, cachedCount }: OfflineIndicatorProps) => {
  const { t } = useLanguage();

  if (isOnline) return null;

  return (
    <div className="flex items-center gap-2 text-xs bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full border border-amber-200">
      <WifiOff className="w-3 h-3" />
      <span>{t("offline.indicator")} • {cachedCount} {t("common.cached")}</span>
    </div>
  );
};
