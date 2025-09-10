import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [isDark, setIsDark] = useState(false);

  // Determine if current effective theme is dark
  useEffect(() => {
    const root = window.document.documentElement;
    let newIsDark = false;
    
    if (theme === "system") {
      const systemIsDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      newIsDark = systemIsDark;
    } else {
      newIsDark = theme === "dark";
    }
    
    setIsDark(newIsDark);
    
    
    // Also listen to system theme changes
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = () => {
      if (theme === "system") {
        setIsDark(mediaQuery.matches);
      }
    };
    
    mediaQuery.addEventListener("change", handleSystemThemeChange);
    return () => mediaQuery.removeEventListener("change", handleSystemThemeChange);
  }, [theme]);

  const handleToggle = () => {
    const newTheme = isDark ? "light" : "dark";
    setTheme(newTheme);
  };

  return (
    <div className="flex items-center space-x-2" data-testid="theme-toggle">
      <Sun className={`h-4 w-4 transition-colors ${isDark ? 'text-muted-foreground' : 'text-yellow-500'}`} />
      <button
        onClick={handleToggle}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary border-2 ${
          isDark ? 'bg-primary border-primary' : 'bg-gray-300 border-gray-400 dark:bg-gray-600 dark:border-gray-500'
        }`}
        data-testid="switch-theme-toggle"
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform duration-200 ${
            isDark ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
      <Moon className={`h-4 w-4 transition-colors ${isDark ? 'text-blue-300' : 'text-muted-foreground'}`} />
    </div>
  );
}