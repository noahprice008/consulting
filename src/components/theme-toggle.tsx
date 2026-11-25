import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "elevex-theme";

export function ThemeToggle({ inline = false }: { inline?: boolean } = {}) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      /* storage unavailable */
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className={inline
        ? "flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-sm font-medium text-cloud/70 transition-colors hover:bg-cloud/8 hover:text-cloud focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
        : "flex size-9 cursor-pointer items-center justify-center rounded-full border border-cloud/15 bg-cloud/5 text-cloud/70 transition-all duration-200 hover:border-electric/40 hover:text-electric focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"}
    >
      {dark ? <Sun className="size-4" strokeWidth={1.9} aria-hidden="true" /> : <Moon className="size-4" strokeWidth={1.9} aria-hidden="true" />}
      {inline && <span>{dark ? "Light mode" : "Dark mode"}</span>}
    </button>

  );
}
