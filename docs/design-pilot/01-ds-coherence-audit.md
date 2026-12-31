# Informe de Coherencia con `anclora-design-system`

> **Fecha:** 2026-12-31 · **Producto:** `anclora-impulso` · **Pantalla evaluada:** `/dashboard` (`app/dashboard/page.tsx` + `components/dashboard-content.tsx` + shell)
> **Estado en inventario DS:** `NOT_ADOPTED` (`anclora-design-system/docs/adoption/ecosystem-adoption.inventory.json:33`).
> **Integridad de repos compartidos:** No se ha modificado `anclora-design-system` ni `anclora-governance` durante este piloto (ambos permanecen intactos en modo solo lectura).

---

## Resumen de hallazgos por clasificación

| Dimensión | Estado | Referencia DS | Referencia Impulso |
| --- | --- | --- | --- |
| Token de marca principal (`#FF6A00`) | **Conforme** | `src/tokens/core.css:93` (`--coin-impulso: #ff6a00`) | `app/globals.css:20,56` (`oklch(0.702 0.204 47.97)`) |
| Idioma y voz (Spanish-first, sin emoji) | **Conforme** | `SKILL.md` / `README.md` | `app/layout.tsx:35` (`lang="es"`), `dashboard-content.tsx` |
| Iconografía Lucide | **Conforme** | `SKILL.md` (stroke 1.5–2px, `currentColor`) | `lucide-react` en `navigation.tsx`, `dashboard-header.tsx`, `dashboard-content.tsx` |
| Componente `.ac-status-flag` | **Conforme (copia embebida)** | `src/components/status-flag.css` | `app/globals.css:269-383` (con overrides `.auth-card`) |
| Tipografía (`DM Sans` vs `Inter`/`Fraunces`) | **Desviación justificada** | `src/tokens/core.css:149-151`, `src/foundations/typography.css` | `app/layout.tsx:10-14` (`DM_Sans` + `JetBrains_Mono`) |
| Lienzo claro con tinte cálido | **Desviación justificada** | `src/tokens/core.css:35` (`#f3f5f8`) | `components/dashboard-layout.tsx:28` (`from-orange-50 to-red-50`) |
| Lienzo oscuro (`#1A1C2B` vs `#1d130d`) | **Pendiente de decisión** | `src/themes/product.css:246-247` (`.product-anclora-impulso` espresso `#1d130d`) | `app/globals.css:50-54` (`#1A1C2B` slate-navy) — se preserva sin cambio unilateral hasta decisión de Governance |
| Colisión de acento secundario (`#C07860`) | **Corregido (local en `.dark --accent`)** | `src/tokens/core.css:83` (`--coin-content: #c07860`) | `app/globals.css:60-61,77-78` reasignado a `#FF6A00` + `#1A1C2B`; variable legada `--copper` conservada para no romper referencias previas |
| Inversión de roles `--primary` / `--accent` entre temas | **Corregido parcialmente** | `src/tokens/semantic.css:225-232` (`--accent` invariante por tema) | `app/globals.css` mantiene `--accent: #FF6A00` y `--accent-foreground: #1A1C2B` (5.87:1) en claro y oscuro |
| Gradientes arcoíris hardcodeados en `/dashboard` | **Corregido** | `src/tokens/semantic.css` (roles semánticos) | `components/dashboard-content.tsx` usa tarjetas neutras con cápsula tonal e icono Lucide + botones `#C2410C`/`#FF6A00` |
| Token `--destructive-foreground` en modo claro | **Corregido** | `src/tokens/semantic.css:284,318` (`#b42318`) | `app/globals.css:22-23` actualizado a `--destructive: oklch(0.471 0.175 28.4)` (`#B42318`) y `--destructive-foreground: oklch(1 0 0)` (`#FFFFFF`); `.dark` a `oklch(0.985 0 0)` |
| Altura mínima de botones (`44px`) | **Corregido en `/dashboard`** | `src/tokens/semantic.css:143` (`--action-min-height: 44px`) | `min-h-[44px]` / `h-11` aplicado en `dashboard-content.tsx`, `dashboard-header.tsx`, `navigation.tsx`, `theme-cycle-button.tsx` |
| Versión de Tailwind en inventario DS | **Pendiente de decisión (DS repo)** | `docs/adoption/ecosystem-adoption.inventory.json:33` (`tailwind: "v3.4"`) | `package.json:99` confirma `tailwindcss: "^4.1.9"` y `@tailwindcss/postcss: "^4.1.9"` (no se editó el repo compartido) |
| Escala de radios y elevación | **Pendiente de verificar** | `src/tokens/core.css:120-125` (`12–34px`) | `app/globals.css:30` (`--radius: 10px`) + utilidades `rounded-2xl/3xl` |
| Adopción formal de `@anclora/design-system` | **Pendiente de verificar** | `ANCLORA-DESIGN-SYSTEM-PRODUCT-MATRIX.md` | `package.json` sin dependencia al DS compartido |

---

## Acciones aplicadas y propuestas pendientes para Governance/DS

1. **Corregido en Impulso:** `--destructive` / `--destructive-foreground` (claro y oscuro), `--accent-foreground` / `--sidebar-accent-foreground` (`#1A1C2B` sobre `#FF6A00`), retirada de `#C07860` de `.dark --accent` y `--sidebar-accent`, sustitución de gradientes arcoíris por tarjetas neutras con cápsula tonal e icono Lucide, y controles `min-h-[44px]` en `/dashboard`.
2. **Propuesta pendiente en Governance/DS (sin modificar repos compartidos):**
   - Decidir oficialmente el fondo oscuro canónico de Impulso: `.product-anclora-impulso` en `anclora-design-system/src/themes/product.css:246` usa `#1d130d` (espresso), mientras `anclora-impulso/app/globals.css:50` usa `#1A1C2B` (slate-navy).
   - Actualizar `anclora-design-system/docs/adoption/ecosystem-adoption.inventory.json:33` de `tailwind: "v3.4"` a `"v4.1"`.
   - Evaluar la eliminación definitiva de `--copper` (`#C07860`) en `lib/impulso-brand.ts` y `app/globals.css` si deja de usarse en pantallas secundarias.
