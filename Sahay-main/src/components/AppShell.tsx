import { ReactNode } from "react";
import { MobileNav } from "./MobileNav";
import { useIsMobile } from "@/hooks/use-mobile";

interface AppShellProps {
  children: ReactNode;
  hideNav?: boolean;
}

export const AppShell = ({ children, hideNav = false }: AppShellProps) => {
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen bg-background">
      <main className={isMobile && !hideNav ? "pb-20" : ""}>
        {children}
      </main>
      {isMobile && !hideNav && <MobileNav />}
    </div>
  );
};
