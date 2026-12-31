import React from "react"
import { render, screen } from "@testing-library/react"
import { DashboardHeader } from "@/components/dashboard-header"
import { Navigation } from "@/components/navigation"

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(() => "/dashboard"),
  useRouter: jest.fn(() => ({ push: jest.fn(), replace: jest.fn(), prefetch: jest.fn() })),
}))

jest.mock("@/lib/contexts/language-context", () => ({
  useLanguage: jest.fn(() => ({
    language: "es",
    setLanguage: jest.fn(),
    t: {
      navigation: {
        dashboard: "Panel",
        nutrition: "Nutrición",
        generateWorkout: "Generar",
        exercises: "Ejercicios",
        progress: "Progreso",
        achievements: "Logros",
        healthPlans: "Planes",
        expandSidebar: "Expandir barra lateral",
        collapseSidebar: "Contraer barra lateral",
      },
      dashboard: {
        welcome: "Bienvenido",
        readyMessage: "Listo para entrenar",
        autoTheme: "Auto",
      },
      settings: {
        theme: "Tema",
        light: "Claro",
        dark: "Oscuro",
        system: "Sistema",
        spanish: "Español",
        english: "Inglés",
      },
    },
  })),
}))

jest.mock("@/lib/contexts/auth-context", () => ({
  useAuth: jest.fn(() => ({
    user: { id: "u1", email: "qa@anclora.test", fullName: "QA User" },
  })),
}))

jest.mock("@/lib/contexts/theme-context", () => ({
  useTheme: jest.fn(() => ({ theme: "dark", setTheme: jest.fn() })),
}))

jest.mock("@/components/dashboard-user-menu", () => ({
  DashboardUserMenu: () => <div data-testid="user-menu" />,
}))

describe("Dashboard shell WCAG 2.2 AA semantics", () => {
  it("renders a single h1 greeting in DashboardHeader with accessible 44px controls", () => {
    render(<DashboardHeader />)
    const headings = screen.getAllByRole("heading", { level: 1 })
    expect(headings).toHaveLength(1)
    expect(headings[0]).toHaveTextContent("Bienvenido, QA User")

    const buttons = screen.getAllByRole("button")
    for (const button of buttons) {
      expect(button.className).toMatch(/min-h-\[44px\]|h-11/)
    }
  })

  it("exposes labeled nav landmark and aria-current='page' on the active link", () => {
    render(<Navigation isCollapsed={false} setIsCollapsed={jest.fn()} />)
    const nav = screen.getByRole("navigation", { name: "Navegación principal" })
    expect(nav).toBeInTheDocument()

    const activeLinks = screen.getAllByRole("link", { current: "page" })
    expect(activeLinks.length).toBeGreaterThanOrEqual(1)
    expect(activeLinks[0]).toHaveAttribute("href", "/dashboard")
  })
})
