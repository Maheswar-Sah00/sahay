import { Home, Mic, History, User, Plus } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";

interface NavItem {
  icon: React.ElementType;
  label: string;
  action: () => void;
  isActive: boolean;
  isPlus?: boolean;
}

export const MobileNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session?.user);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsLoggedIn(!!session?.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Determine active states
  const isOnDashboard = location.pathname === "/dashboard";
  const isHistoryTab = isOnDashboard && location.search.includes("tab=history");
  const isRehearseTab = location.pathname === "/rehearsal";
  const isProfile = location.pathname === "/profile";
  const isHome = location.pathname === "/" || (isLoggedIn && isOnDashboard && !isHistoryTab && !isRehearseTab && location.search !== "?action=new-class");

  const handleHomeClick = () => {
    if (isLoggedIn) {
      navigate("/dashboard");
    } else {
      navigate("/");
    }
  };

  const handleRehearseClick = () => {
    navigate("/rehearsal");
  };

  const handleHistoryClick = () => {
    navigate("/dashboard?tab=history");
  };

  const handleProfileClick = () => {
    navigate("/profile");
  };

  const handleAddClassClick = () => {
    navigate("/dashboard?action=new-class");
  };

  const navItems: NavItem[] = [
    {
      icon: Home,
      label: t("nav.home"),
      action: handleHomeClick,
      isActive: isHome,
    },
    {
      icon: Mic,
      label: t("dashboard.rehearse"),
      action: handleRehearseClick,
      isActive: isRehearseTab,
    },
    {
      icon: Plus,
      label: t("nav.add"),
      action: handleAddClassClick,
      isActive: false,
      isPlus: true,
    },
    {
      icon: History,
      label: t("nav.history"),
      action: handleHistoryClick,
      isActive: isHistoryTab,
    },
    {
      icon: User,
      label: t("nav.profile"),
      action: handleProfileClick,
      isActive: isProfile,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border/40 safe-area-bottom shadow-lg shadow-black/5">
      <div className="flex items-center justify-around h-20 max-w-md mx-auto px-2">
        {navItems.map((item, index) => {
          const Icon = item.icon;

          if (item.isPlus) {
            return (
              <div key={index} className="relative -top-6">
                <button
                  onClick={item.action}
                  className="flex items-center justify-center w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all active:scale-95"
                >
                  <Icon className="w-8 h-8" strokeWidth={2.5} />
                </button>
              </div>
            );
          }

          return (
            <button
              key={index}
              onClick={item.action}
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 w-full h-full transition-all duration-200 active:scale-95",
                item.isActive
                  ? "text-primary"
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              <Icon
                className={cn(
                  "w-6 h-6 transition-all duration-200",
                  // Removed fill-current to fix the "blob" issue
                  item.isActive && "scale-110 stroke-[2.5px]"
                )}
                strokeWidth={2}
              />
              <span className={cn(
                "text-[10px] font-medium tracking-wide",
                item.isActive ? "text-primary" : "text-slate-400"
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

