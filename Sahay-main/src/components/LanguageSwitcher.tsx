import { Globe, Check } from "lucide-react";
import { useLanguage, Language, languageNames } from "@/contexts/LanguageContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const languageLabels: Record<Language, { short: string; native: string }> = {
  en: { short: "EN", native: "English" },
  hi: { short: "हि", native: "हिन्दी" },
  te: { short: "తె", native: "తెలుగు" },
};

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  const languages: Language[] = ["en", "hi", "te"];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 bg-secondary hover:bg-secondary/80 border border-border rounded-full px-3 py-2 text-sm font-medium text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20">
          <Globe className="w-4 h-4 text-primary" />
          <span className="font-semibold">{languageLabels[language].short}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[160px] p-1">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang}
            onClick={() => setLanguage(lang)}
            className={cn(
              "cursor-pointer rounded-lg px-3 py-2.5 flex items-center justify-between",
              language === lang 
                ? "bg-primary/10 text-primary" 
                : "hover:bg-muted"
            )}
          >
            <div className="flex items-center gap-2">
              <span className="text-lg font-medium">{languageLabels[lang].short}</span>
              <span className={cn(
                "text-sm",
                language === lang ? "text-primary" : "text-muted-foreground"
              )}>
                {languageLabels[lang].native}
              </span>
            </div>
            {language === lang && (
              <Check className="w-4 h-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
