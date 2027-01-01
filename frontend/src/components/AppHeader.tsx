import type { ReactNode } from "react";
import { Brand } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";

export function AppHeader({
  homeTo = "/",
  actions,
}: {
  homeTo?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-gold/30 bg-cream/90 px-4 py-3 dark:bg-card">
      <Brand to={homeTo} />
      <div className="flex items-center gap-2">
        {actions}
        <ThemeToggle />
      </div>
    </header>
  );
}
