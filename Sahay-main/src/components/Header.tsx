import { Link, useLocation } from "react-router-dom";
import sahayLogo from "@/assets/sahay-logo.png";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Header() {
  const location = useLocation();

  // After login, home link should go to dashboard, not landing page
  const homeLink = location.pathname === "/" ? "/" : "/dashboard";

  return (
    <header className="sticky top-0 z-40 w-full bg-background/95 backdrop-blur-sm border-b border-border/40">
      <div className="flex items-center justify-between h-16 px-5 max-w-md mx-auto">
        {/* Logo - no box, just the image which includes name - BIGGER */}
        <Link to={homeLink} className="flex items-center">
          <img
            src={sahayLogo}
            alt="Sahay"
            className="h-28 w-auto object-contain"
          />
        </Link>

        {/* Language Switcher */}
        <LanguageSwitcher />
      </div>
    </header>
  );
}
