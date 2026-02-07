import { User, LogOut, Globe, Check } from "lucide-react";
import { useLanguage, Language } from "@/contexts/LanguageContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface ProfileDropdownProps {
  userName: string;
  userEmail: string;
  onSignOut: () => void;
  triggerId?: string;
}

const languageLabels: Record<Language, { short: string; native: string }> = {
  en: { short: "EN", native: "English" },
  hi: { short: "हि", native: "हिन्दी" },
  te: { short: "తె", native: "తెలుగు" },
};

export function ProfileDropdown({ userName, userEmail, onSignOut, triggerId }: ProfileDropdownProps) {
  const { language, setLanguage } = useLanguage();
  const languages: Language[] = ["en", "hi", "te"];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          id={triggerId}
          className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center hover:ring-2 hover:ring-primary/20 transition-all focus:outline-none"
        >
          <User className="w-5 h-5 text-primary" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {/* User Info */}
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{userName}</p>
            <p className="text-xs leading-none text-muted-foreground truncate">
              {userEmail}
            </p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {/* Language Selection - renders as direct items, no submenu alignment issues */}
        <DropdownMenuLabel className="text-xs text-muted-foreground font-normal flex items-center gap-2">
          <Globe className="w-3 h-3" />
          Language
        </DropdownMenuLabel>
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang}
            onClick={() => setLanguage(lang)}
            className={cn(
              "cursor-pointer flex items-center justify-between pl-6",
              language === lang && "bg-primary/5"
            )}
          >
            <span className={cn(
              "text-sm",
              language === lang ? "font-medium text-foreground" : "text-muted-foreground"
            )}>
              {languageLabels[lang].native}
            </span>
            {language === lang && (
              <Check className="w-4 h-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        {/* Sign Out */}
        <DropdownMenuItem
          onClick={onSignOut}
          className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}