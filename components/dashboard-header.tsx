"use client"

import { useMemo } from "react"
import { Globe } from "lucide-react"

import { DashboardUserMenu } from "@/components/dashboard-user-menu"
import { ThemeCycleButton } from "@/components/theme-cycle-button"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useAuth } from "@/lib/contexts/auth-context"
import { useLanguage } from "@/lib/contexts/language-context"

export function DashboardHeader() {
  const { user } = useAuth()
  const { language, setLanguage, t } = useLanguage()

  const welcomeMessage = useMemo(() => {
    const name = user?.fullName || user?.email?.split("@")[0] || "Usuario"
    return `${t.dashboard.welcome}, ${name}`
  }, [t, user?.email, user?.fullName])

  return (
    <header className="sticky top-0 z-30 flex min-h-18 flex-col justify-center gap-3 border-b border-orange-200/70 bg-white/78 px-4 py-3 backdrop-blur-xl dark:border-orange-400/10 dark:bg-slate-950/82 md:flex-row md:items-center md:justify-between md:px-6">
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[clamp(1rem,1.8vw,1.85rem)] font-semibold leading-tight text-slate-900 dark:text-white">
          {welcomeMessage}
        </h1>
        <p className="truncate text-[clamp(0.72rem,0.95vw,0.92rem)] text-slate-600 dark:text-slate-400">
          {t.dashboard.readyMessage}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 md:flex-nowrap">
        <ThemeCycleButton />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-11 min-h-[44px] rounded-2xl bg-white/80 px-3 dark:bg-slate-950/70">
              <Globe className="h-4 w-4" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">{language === "es" ? "ES" : "EN"}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-2xl">
            <DropdownMenuItem onClick={() => setLanguage("es")}>{t.settings.spanish}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage("en")}>{t.settings.english}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DashboardUserMenu />
      </div>
    </header>
  )
}
