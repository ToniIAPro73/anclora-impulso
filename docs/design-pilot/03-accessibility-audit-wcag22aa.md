# Evaluación de Accesibilidad (WCAG 2.2 AA)

> **Referencia:** WCAG 2.2 nivel AA. Prioridad: **modo claro**, con revisión de **modo oscuro**.
> **Pantallas evaluadas:**
> - Actual: código fuente de `/dashboard` (`dashboard-header.tsx`, `navigation.tsx`, `dashboard-content.tsx`, `app/globals.css`).
> - Propuesta Stitch: [evidence/stitch-dashboard-light.html](evidence/stitch-dashboard-light.html) y [evidence/stitch-dashboard-light.png](evidence/stitch-dashboard-light.png).

---

## 1. Contraste verificado matemáticamente (fórmula luminancia relativa WCAG)

| Par de color (texto / fondo) | Ratio | AA texto (4.5:1) | AA UI/grande (3.0:1) | Estado en |
| --- | --- | --- | --- | --- |
| `#FFFFFF` sobre `#FF6A00` (naranja Impulso) | **2.87:1** | FAIL | FAIL | Actual (riesgo en tokens) |
| `#1A1C2B` sobre `#FF6A00` (naranja Impulso) | **5.87:1** | PASS | PASS | Propuesta Stitch (CTA hero) |
| `#FFFFFF` sobre `#F97316` (`orange-500`) | **2.80:1** | FAIL | FAIL | Actual (nav activo, CTAs) |
| `#FFFFFF` sobre `#EF4444` (`red-500`) | **3.76:1** | FAIL | PASS | Actual (nav activo, badge high) |
| `#FFFFFF` sobre `#EC4899` (`pink-500`) | **3.53:1** | FAIL | PASS | Actual (fin gradiente CTAs) |
| `#FFFFFF` sobre `#10B981` (`emerald-500`) | **2.54:1** | FAIL | FAIL | Actual (card Nutrición) |
| `#FFFFFF` sobre `#14B8A6` (`teal-500`) | **2.49:1** | FAIL | FAIL | Actual (card Nutrición) |
| `#FFFFFF` sobre `#06B6D4` (`cyan-500`) | **2.43:1** | FAIL | FAIL | Actual (card Ejercicios) |
| `#FFFFFF` sobre `#3B82F6` (`blue-500`) | **3.68:1** | FAIL | PASS | Actual (card Ejercicios) |
| `#FFFFFF` sobre `#A855F7` (`purple-500`) | **3.96:1** | FAIL | PASS | Actual (card Progreso) |
| `#FFEDD5` (`orange-100`) sobre `#F97316` | **2.45:1** | FAIL | FAIL | Actual (desc card Workout) |
| `#DBEAFE` (`blue-100`) sobre `#06B6D4` | **1.99:1** | FAIL | FAIL | Actual (desc card Ejercicios) |
| `#D1FAE5` (`emerald-100`) sobre `#10B981` | **2.24:1** | FAIL | FAIL | Actual (desc card Nutrición) |
| `#FFFFFF` sobre `#C07860` (`--copper` dark) | **3.44:1** | FAIL | PASS | Actual (dark `--accent-fg`) |
| `#C07860` sobre `#1A1C2B` | **4.90:1** | PASS | PASS | Actual (texto copper en dark) |
| `#FFFFFF` sobre `#C2410C` (`orange-700`) | **5.18:1** | PASS | PASS | Propuesta Stitch (CTA aviso) |
| `#FFFFFF` sobre `#047857` (`emerald-700`) | **5.48:1** | PASS | PASS | Objetivo `DESIGN.md` |
| `#1A1C2B` sobre `#FFFFFF` | **16.87:1** | PASS | PASS | Actual y Stitch |
| `#64748B` sobre `#FFFFFF` | **4.76:1** | PASS | PASS | Actual y Stitch |
| `#64748B` sobre `#F8FAFC` | **4.55:1** | PASS | PASS | Actual y Stitch |
| `#FAFAFA` sobre `#1A1C2B` (dark) | **16.16:1** | PASS | PASS | Actual (dark) |
| `#94A3B8` sobre `#020617` (dark) | **7.87:1** | PASS | PASS | Actual (dark) |

---

## 2. Matriz de hallazgos y estado final en `/dashboard` (código + runtime)

| ID | Estado anterior | Evidencia runtime (`runtime-audit-results.json`, 8/8 vistas) | Resultado | Pendiente |
| --- | --- | --- | --- | --- |
| A11Y-01 | FAIL (Alta) — texto blanco sobre gradientes (1.99:1–3.96:1) | Claro: nav activo y CTA hero **5.18:1** (`#FFFFFF`/`#C2410C`). Oscuro: nav activo y CTA hero **5.87:1** (`#1A1C2B`/`#FF6A00`). Tarjetas neutras sin gradientes arcoíris en capturas 1440/768/390/375. | **PASS** | — |
| A11Y-02 | FAIL (Alta) — sin `<h1>` | `headings: { h1: 1, h2: 1 }` en las 8 vistas; `h1` oscuro **16.87:1**. | **PASS** | — |
| A11Y-03 | FAIL (Alta) — `input[type="time"]` sin `id`/`htmlFor` | `timeLabel: true` (`label[for="reminder-time"]` vinculado a `#reminder-time`) en las 8 vistas. | **PASS** | — |
| A11Y-04 | FAIL (Media) — botones de 28–32px / header `h-10` | `0` controles `<44px` en header, nav y contenido principal. Solo 5 enlaces inline de `LegalFooter` (`16px`). | **PASS (dashboard)** | Evaluar hit area de enlaces de `LegalFooter` |
| A11Y-05 | FAIL (Media) — 4 toggles sin `aria-pressed` | `ariaPressed: 4` en las 8 vistas; `Space` conmutó `"true"` → `"false"` en desktop claro. | **PASS** | — |
| A11Y-06 | FAIL (Media) — `<nav>` sin `aria-label` ni `aria-current` | `navs: ["Navegación principal"]` y `ariaCurrent: 1` en las 8 vistas. | **PASS** | — |
| A11Y-07 | FAIL (Media) — `--destructive-foreground` igual a `--destructive` (1:1) | Corregido en `app/globals.css` (`#B42318`/`#FFFFFF` claro; `oklch(0.985 0 0)` oscuro). | **PASS (código + build)** | Validación visual con error destructivo activo |
| A11Y-08 | FAIL (Baja) — `orange-600/80` sobre blanco (~3.56:1 en 10px) | Actualizado a `text-orange-700 dark:text-orange-300` en `navigation.tsx` y `dashboard-user-menu.tsx`. | **PASS** | Medición directa en sRGB (`oklch` en Chromium) |

> **Nota teclado (resuelto):** Re-verificado con `scripts/runtime-dashboard-qa.mjs` esperando transiciones reales de Radix `DropdownMenu` (`header button[aria-haspopup="menu"]`): `menuOpened: true`, `triggerStateOpen: "open"`, `menuClosedAfterEsc: true`, `triggerStateClosed: "closed"`, `focusReturnedToTrigger: true`, `focusAfterTab: button[data-testid="user-menu"]`. El `false` previo se debió a espera fija de 200ms y selector ambiguo en el script temporal (sin defecto en el producto). No se declara conformidad WCAG 2.2 AA completa sin prueba con lector de pantalla (NVDA/VoiceOver) y backend real.

---

## 3. Verificación automática de las propuestas Stitch y versión local corregida

| Criterio | Desktop claro (`light`) | Desktop oscuro (`dark`) | Móvil oscuro original (`mobile-dark`) | Móvil oscuro corregido local (`mobile-dark-fixed`) |
| --- | --- | --- | --- | --- |
| `lang="es"` | **PASS** | **PASS** (`class="dark"`) | **PASS** (`class="dark"`) | **PASS** (`class="dark"`) |
| `<h1>` único | **PASS** (`1 h1`, `5 h2`, `4 h3`) | **PASS** (`1 h1`, `5 h2`, `4 h3`) | **PASS** (`1 h1`, `6 h2`, `7 h3`) | **PASS** (`1 h1`) |
| `aria-current="page"` | **PASS** (`1`) | **PASS** (`1`) | **FAIL** (`0`) | **PASS** (`1`) |
| `aria-pressed` en toggles | **PASS** (`4`) | **PASS** (`5`) | **FAIL** (`0`) | **PASS** (`4`) |
| `<label for=...>` | **PASS** (`1`) | **PASS** (`1`) | **PASS** (`1`) | **PASS** (`1`) |
| `BrandLogo` oficial | **FAIL** (icono genérico) | **FAIL** (icono genérico) | **FAIL** (monograma `AI`) | **PASS** (`public/anclora-impulso.png`, `brokenImgs: 0`) |
| Flecha CTA | Icono | Icono | **FAIL** (`->` ASCII) | **PASS** (SVG Lucide `arrow-right`) |
| Overflow horizontal (375 / 390px) | N/A | N/A | Sin medir | **PASS** (`375/375`, `390/390`) |
| Controles `min-h-[44px]` | **PASS** (`36`) | **PASS** (`36`) | **PASS** (`21`) | **PASS** (`21`) |
| Gradientes arcoíris | **PASS** (`0`) | **PASS** (`0`) | **PASS** (`0`) | **PASS** (`0`) |
| Emojis | **PASS** (`0`) | **PASS** (`0`) | **PASS** (`0`) | **PASS** (`0`) |

> **Proveniencia:** `stitch-dashboard-mobile-dark.html`/`.png` se conservan intactos como evidencia original generada por Stitch. `stitch-dashboard-mobile-dark-fixed.html` y sus capturas `local-mobile-dark-fixed-375.png` y `local-mobile-dark-fixed-390.png` son correcciones **locales** verificadas con `agent-browser` (no regeneradas en Stitch).

---

## 4. Pendientes de validación manual / en runtime

- Orden real de tabulación (`Tab` / `Shift+Tab`) y visibilidad de `:focus-visible` en navegador real (teclado).
- Lectura con lector de pantalla (NVDA/VoiceOver) de los badges de prioridad y estados de toggles.
- Validación visual en **móvil claro** y **tablet (`768px`)**.
