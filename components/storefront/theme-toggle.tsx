"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

const subscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const dark = mounted && resolvedTheme === "dark";

  return <Button type="button" size="icon" variant="ghost" className="icon-button" aria-label="حالت تیره"
    aria-pressed={dark} onClick={() => setTheme(dark ? "light" : "dark")}>
    <Moon className="size-5 dark:hidden" /><Sun className="hidden size-5 dark:block" />
  </Button>;
}
