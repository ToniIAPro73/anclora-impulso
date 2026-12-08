import type React from "react"

import { AuthPreferences } from "@/components/auth-preferences"

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="relative">
      <div className="absolute right-3 top-3 z-20 min-[1280px]:right-6 min-[1280px]:top-4">
        <AuthPreferences />
      </div>
      {children}
    </div>
  )
}
