"use client"

import { Globe } from "lucide-react"

import { ThemeCycleButton } from "@/components/theme-cycle-button"
import { useLanguage } from "@/lib/contexts/language-context"
import { cn } from "@/lib/utils"

const pill = "flex h-10 items-center rounded-full border border-orange-200/80 bg-white/70 backdrop-blur dark:border-white/10 dark:bg-slate-900/70"
const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"

// Theme and language on the access screens (ANCLORA_AUTH_LOGIN_SCREEN_CONTRACT).
export function AuthPreferences() {
  const { language, setLanguage, t } = useLanguage()
  const next = language === "es" ? "en" : "es"
  const nextLabel = next === "es" ? t.settings.spanish : t.settings.english

  return (
    <div className="flex items-center gap-2">
      <ThemeCycleButton />
      <button
        type="button"
        onClick={() => setLanguage(next)}
        aria-label={`${t.settings.language}: ${language === "es" ? t.settings.spanish : t.settings.english} → ${nextLabel}`}
        title={`${t.settings.language}: ${language === "es" ? t.settings.spanish : t.settings.english} → ${nextLabel}`}
        className={cn(pill, focus, "w-10 justify-center text-gray-700 dark:text-gray-200")}
      >
        <Globe className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
      </button>
    </div>
  )
}
