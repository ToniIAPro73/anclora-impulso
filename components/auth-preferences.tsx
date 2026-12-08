"use client"

import { Globe, Monitor, Moon, Sun } from "lucide-react"

import { useLanguage } from "@/lib/contexts/language-context"
import { useTheme } from "@/lib/contexts/theme-context"
import { cn } from "@/lib/utils"

const themes = [
  { value: "dark", Icon: Moon },
  { value: "light", Icon: Sun },
  { value: "system", Icon: Monitor },
] as const

const pill = "flex h-10 items-center rounded-full border border-orange-200/80 bg-white/70 backdrop-blur dark:border-white/10 dark:bg-slate-900/70"
const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"

// Theme and language on the access screens (ANCLORA_AUTH_LOGIN_SCREEN_CONTRACT).
export function AuthPreferences() {
  const { language, setLanguage, t } = useLanguage()
  const { theme, setTheme } = useTheme()
  const next = language === "es" ? "en" : "es"
  const index = themes.findIndex((item) => item.value === theme)
  const current = themes[index]
  const following = themes[(index + 1) % themes.length]
  const themeLabel = `${t.settings.theme}: ${t.settings[current.value]} → ${t.settings[following.value]}`

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setTheme(following.value)}
        aria-label={themeLabel}
        title={themeLabel}
        className={cn(pill, focus, "w-10 justify-center text-orange-500")}
      >
        <current.Icon className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => setLanguage(next)}
        aria-label={`${t.settings.language}: ${next === "es" ? t.settings.spanish : t.settings.english}`}
        className={cn(pill, focus, "gap-2 px-3 text-xs font-bold text-gray-700 dark:text-gray-200")}
      >
        <Globe className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
        {language === "es" ? t.settings.spanish : t.settings.english}
      </button>
    </div>
  )
}
