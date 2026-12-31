"use client"

import { Monitor, Moon, Sun } from "lucide-react"

import { useLanguage } from "@/lib/contexts/language-context"
import { useTheme } from "@/lib/contexts/theme-context"
import { cn } from "@/lib/utils"

const themes = [
  { value: "dark", Icon: Moon },
  { value: "light", Icon: Sun },
  { value: "system", Icon: Monitor },
] as const

// The only theme control of the product: shows the current theme, each press moves to the next one.
export function ThemeCycleButton({ className }: { className?: string }) {
  const { t } = useLanguage()
  const { theme, setTheme } = useTheme()
  const index = themes.findIndex((item) => item.value === theme)
  const current = themes[index]
  const following = themes[(index + 1) % themes.length]
  const label = `${t.settings.theme}: ${t.settings[current.value]} → ${t.settings[following.value]}`

  return (
    <button
      type="button"
      onClick={() => setTheme(following.value)}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-orange-200/80 bg-white/70 text-orange-700 backdrop-blur focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-white/10 dark:bg-slate-900/70 dark:text-orange-400",
        className,
      )}
    >
      <current.Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  )
}
