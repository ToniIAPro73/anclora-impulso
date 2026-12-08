"use client"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useLanguage } from "@/lib/contexts/language-context"
import { Globe } from "lucide-react"
import { ThemeCycleButton } from "@/components/theme-cycle-button"

export function LanguageThemeSelector() {
  const { language, setLanguage, t } = useLanguage()

  return (
    <div className="flex items-center gap-2">
      {/* Language Selector */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 px-0">
            <Globe className="h-4 w-4" />
            <span className="sr-only">{t.settings.language}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setLanguage("es")}>
            <span className={language === "es" ? "font-semibold" : ""}>{t.settings.spanish}</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setLanguage("en")}>
            <span className={language === "en" ? "font-semibold" : ""}>{t.settings.english}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ThemeCycleButton className="h-8 w-8" />
    </div>
  )
}
