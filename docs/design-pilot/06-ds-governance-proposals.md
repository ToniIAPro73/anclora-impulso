# Propuestas para `anclora-governance` y `anclora-design-system`

> **Estado:** Propuesta lista para revisión — **no se ha modificado ningún repositorio compartido** (`anclora-design-system` ni `anclora-governance`).
> **Origen:** Piloto de diseño y accesibilidad de `anclora-impulso` (commit local `7c7fdf2`).
> **Búsqueda previa en Governance:** No existe ninguna decisión aprobada en `anclora-governance/standards/` ni `anclora-vault/00-governance/decisions/` que resuelva `#1A1C2B` vs `#1d130d` ni `--coin-content` vs `--copper`.

---

## Propuesta 1 — Fondo oscuro canónico de `anclora-impulso` (`#1A1C2B` vs `#1d130d`)

- **Problema:**
  - `anclora-design-system/src/themes/product.css:246-247` define `.product-anclora-impulso { --bg: #1d130d; --bg-raised: #281910; --bg-strong: #342117; }` (marrón espresso cálido).
  - `anclora-impulso/app/globals.css:50-54` define `--background: oklch(0.218 0.026 266.38)` (`#1A1C2B`, slate-navy frío), que es el que se usa en producción y sobre el que está calibrado `#FF6A00` (**5.87:1** con `#1A1C2B`).
- **Alternativas:**
  - **Opción A (Recomendada):** Actualizar `.product-anclora-impulso` en `anclora-design-system/src/themes/product.css` a `#1A1C2B` (canvas) + `#232638` (raised) + `#2D3148` (strong). Menor riesgo, respeta el producto real ya desplegado y el contraste verificado con `#FF6A00`.
  - **Opción B:** Migrar `anclora-impulso` al tema espresso `#1d130d`. Requiere rediseñar `app/globals.css`, `dashboard-layout.tsx`, todas las pantallas y re-verificar contraste completo.
- **Impacto / repositorios afectados:** `anclora-design-system` (`src/themes/product.css`, `src/examples/premium/impulso-action-hub.example.html`) y `anclora-impulso/DESIGN.md`.
- **Migración:** Sin cambios de código en Impulso si se aprueba la Opción A; solo alinear `product.css` y ejemplos del DS.

---

## Propuesta 2 — Tokens de color y retirada de `--copper` (`#C07860`)

- **Auditoría real de consumidores en `anclora-impulso`:**
  - `--coin-content: #c07860` (`anclora-design-system/src/tokens/core.css:83`) pertenece a `anclora-content-generator-ai`.
  - En `anclora-impulso`, `--copper` (`#C07860`) **no tiene ningún consumidor visual en `app/`, `components/` ni `lib/`**, salvo su declaración en `app/globals.css:41,120`, `premiumCopper: '#C07860'` en `lib/impulso-brand.ts:7` y la aserción de contrato en `__tests__/branding.test.ts:9`.
  - `.dark --accent` y `.dark --sidebar-accent` ya se reasignaron en el commit `7c7fdf2` a `--coin-impulso` (`#FF6A00`) con `--accent-foreground: #1A1C2B` (5.87:1).
- **Clasificación:**
  - Token de marca/producto: `--coin-impulso` (`#FF6A00`).
  - Token semántico: `--accent`, `--sidebar-accent`, `--destructive` (`#B42318`).
  - Token legado a retirar: `--copper` / `premiumCopper` (`#C07860`).
- **Recomendación:** Mantenerlo hasta decisión explícita de branding; si se aprueba su retirada, actualizar conjuntamente `app/globals.css`, `lib/impulso-brand.ts` y `__tests__/branding.test.ts`.

---

## Propuesta 3 — Corrección de versión de Tailwind en inventario del Design System

- **Evidencia real:**
  - `anclora-impulso/package.json:99`: `"tailwindcss": "^4.1.9"` (`@tailwindcss/postcss: "^4.1.9"`).
  - `anclora-impulso/pnpm-lock.yaml:4623`: `tailwindcss@4.3.3` instalado.
  - `anclora-design-system/docs/adoption/ecosystem-adoption.inventory.json:33`: indica erróneamente `"tailwind":"v3.4"`.
- **Diff recomendado para `anclora-design-system/docs/adoption/ecosystem-adoption.inventory.json`:**

```diff
-    {"repo":"anclora-impulso","kind":"frontend","stack":"Next 14 / React 18","bundler":"Next","tailwind":"v3.4","headless":"shadcn","ds":"none","profile":"P-WKS","theme":"class + ThemeProvider","adoptionStage":"NOT_ADOPTED","referenceConsumer":false,"localFramework":"shadcn tokens","bridge":"none","priority":"straightforward P-WKS"},
+    {"repo":"anclora-impulso","kind":"frontend","stack":"Next 14 / React 18","bundler":"Next","tailwind":"v4.3","headless":"shadcn","ds":"none","profile":"P-WKS","theme":"class + ThemeProvider","adoptionStage":"NOT_ADOPTED","referenceConsumer":false,"localFramework":"shadcn tokens","bridge":"none","priority":"straightforward P-WKS"},
```
