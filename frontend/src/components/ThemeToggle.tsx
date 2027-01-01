import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme";

export function ThemeToggle() {
  const { preference, cyclePreference } = useTheme();
  const label =
    preference === "system"
      ? "Theme: system"
      : preference === "dark"
        ? "Theme: dark"
        : "Theme: light";

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={cyclePreference}
      aria-label={label}
      title={label}
    >
      {preference === "dark" ? (
        <Moon className="h-4 w-4" />
      ) : preference === "light" ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Monitor className="h-4 w-4" />
      )}
      <span className="hidden sm:inline">{label}</span>
    </Button>
  );
}
