# DESIGN.md — Anclora Impulso

> **Document status:** Pilot closed — `PASS_WITH_GAPS` (2026-12-31) — Stitch & AOS design pilot.
> **Canonical parent:** `anclora-design-system` (`src/tokens/core.css`, `src/tokens/semantic.css`, `src/themes/product.css`).
> **Product scope:** `anclora-impulso` (Next.js 14, React 18, **Tailwind CSS `^4.1.9`**, Radix UI + shadcn/ui).
> **Adoption state in DS inventory:** `NOT_ADOPTED` (`docs/adoption/ecosystem-adoption.inventory.json:33`, which still lists `tailwind: "v3.4"` — discrepancy documented in `01-ds-coherence-audit.md`). This file documents the **actual product design** alongside the **inherited Anclora Design System contract** so designers and tools (including Stitch) preserve brand fidelity without duplicating global DS rules.

---

## 1. Visual Identity & Brand Principles

**Product:** Anclora Impulso — AI-first fitness & wellness coaching SaaS (*Momentum Fitness*).
**Voice:** Spanish-first (`lang="es"`, bilingual ES/EN). Encouraging, direct, action-oriented, zero emoji.
**Iconography:** Lucide icons only (`lucide-react`, stroke 1.5–2px, `currentColor`). Coin medallion (`BrandLogo`) is never recolored.

### Design Principles

1. **Next-Best-Action First** — The primary workspace surface (`/dashboard`) leads with the user's single highest-value action before secondary telemetry.
2. **High-Energy, Low-Noise Coaching** — Vibrant Momentum Orange (`#FF6A00`) signals action, focus, and streaks; calm neutral surfaces hold data and plans without competing.
3. **Accessible Dual-Theme Clarity** — Light mode (daytime readability) and dark mode (low-light training sessions) must both meet WCAG 2.2 AA contrast. Never pair white text with raw `#FF6A00` (2.87:1 fails AA).
4. **Honest Progress Semantics** — Metrics (adherence, consistency, volume, PRs) are labeled clearly with time windows and units; color is never the sole carrier of status.
5. **Zero Layout Shift** — Contextual incident markers (`.ac-status-flag`) and hover/focus states remain out-of-flow and respect `prefers-reduced-motion`.

---

## 2. Inheritance vs Impulso-Specific Tokens

| Layer | Inherited from `anclora-design-system` | Impulso Actual Implementation (`app/globals.css`) | Notes |
| --- | --- | --- | --- |
| Brand Coin / Accent | `--coin-impulso: #ff6a00` (`core.css`) | `--accent: oklch(0.702 0.204 47.97)` (`#FF6A00`) in both light & dark; ink `#1A1C2B` (5.87:1) | Aligned across themes; `#C07860` removed from `.dark --accent` |
| Dark Canvas | `.product-anclora-impulso --bg: #1d130d` (warm espresso) | `--background: oklch(0.218 0.026 266.38)` (`#1A1C2B` cool slate-navy) | **Pending Governance decision** — preserved `#1A1C2B` until adjudicated |
| Dark Raised Surface | `--bg-raised: #281910` / `--bg-strong: #342117` | `--card: #1A1C2B` + Tailwind `slate-950/900`, `gray-800/80` | **Pending Governance decision** — paired with dark canvas |
| Light Canvas | `--group-canvas-light: #f3f5f8` / surface `#ffffff` | `--background: #ffffff`, layout gradient `orange-50 → red-50` | Impulso uses warm-tinted light backdrop |
| Secondary Warm Accent | `--coin-content: #c07860` (belongs to Content Generator) | `--copper: oklch(0.613 0.106 43.14)` (`#C07860`) retained as legacy var only; `.dark --accent` & `--sidebar-accent` moved to `#FF6A00` | **Mitigated** — active accent tokens no longer collide |
| Display / Body Fonts | `Fraunces` (display) + `Inter` (UI) + `JetBrains Mono` | `DM Sans` (`--font-dm-sans`) + `JetBrains Mono` | **Justified deviation** — no serif display in current UI |
| Status Flag Component | `src/components/status-flag.css` (`.ac-status-flag`) | Inlined in `app/globals.css` with `.auth-card` overrides | Only DS component currently embedded |
| Border Radius Scale | `--radius-sm: 12px`, `md: 18px`, `lg: 24px`, `xl: 32px` | Base `--radius: 0.625rem` (10px), components use `rounded-2xl` / `3xl` | Partially aligned visually, token scales differ |
| Action Min Height | `--action-min-height: 44px` | `min-h-[44px]` applied across dashboard CTAs, header controls, nav links, and reminder toggles | **Fixed** on `/dashboard` shell & content |

---

## 3. Color Palette

### Core Brand & Surfaces

| Token / Role | Light Mode | Dark Mode | Contrast Target |
| --- | --- | --- | --- |
| Primary Brand (Momentum Orange) | `#FF6A00` (`oklch(0.702 0.204 47.97)`) | `#FF6A00` | Use **dark ink `#1A1C2B`** (5.87:1) on `#FF6A00`; **do NOT use white** (2.87:1) |
| Primary Text / Interior Ink | `#1A1C2B` (`oklch(0.218 0.026 266.38)`) | `#FAFAFA` (`oklch(0.985 0)`) | 16.87:1 light / 16.16:1 dark |
| Secondary / Muted Text | `#64748B` (slate-500) / `#475569` (slate-600) | `#94A3B8` (slate-400) | ≥4.5:1 on card surface |
| Canvas Background | `#FFFFFF` (with subtle warm wash) | `#1A1C2B` (app token) / `#020617` (shell) | Target: unify to single dark canvas |
| Card / Raised Surface | `#FFFFFF` (85–98% opacity) | `#232638` (recommended raised step) | Distinct border `1px` |
| Copper Accent (Impulso secondary) | `#C07860` (`--copper`) | `#C07860` | 4.90:1 text on `#1A1C2B`; **avoid white text** on `#C07860` (3.44:1) |
| Focus Ring | `#FF6A00` (outline) / darkened `#C2410C` on light | `#FF6A00` / `#FDBA74` | ≥3:1 non-text contrast |
| Destructive (fixed in `app/globals.css`) | `#FFFFFF` text on `#B42318` (`oklch(0.471 0.175 28.4)`) | `oklch(0.985 0 0)` text on `oklch(0.396 0.141 25.723)` | Aligned with DS `--status-danger-text` / AA contrast |

### Accessible Action & Status Colors (Recommended Target for Redesigns)

- **Primary action fill (when white text is required):** `#C2410C` (orange-700, 5.18:1 with `#FFFFFF`) or `#FF6A00` with `#1A1C2B` ink (5.87:1).
- **Nutrition / Success accent:** `#047857` (emerald-700, 5.48:1 with `#FFFFFF`).
- **Warning / Incident:** Light `#B45309` / `#92400E` on white; Dark `#F59E0B` on `#0F172A`.
- **Danger / High priority:** Light `#B42318` on `rgba(229,62,62,0.12)`; Dark `#FFB8B9` on `rgba(225,87,89,0.18)`.
- **Neutral / Info:** Slate tones with visible `1px` semantic border.

---

## 4. Typography

| Role | Font Family | Size / Fluid Scale | Weight | Line Height / Tracking |
| --- | --- | --- | --- | --- |
| Page Title (`h1`) | DM Sans (`var(--font-dm-sans)`) | `clamp(1.375rem, 2vw, 1.85rem)` | 600–700 | `1.15` / `-0.02em` |
| Section / Hero Title (`h2`) | DM Sans | `1.5rem` (24px) | 600 | `1.2` / `-0.02em` |
| Card Title (`h3`) | DM Sans | `0.875rem – 1.05rem` | 600 | `1.3` |
| Body | DM Sans | `0.875rem – 1rem` (14–16px) | 400 | `1.5 – 1.6` |
| Eyebrow / Overline | DM Sans | `0.6875rem` (11px) | 600 | uppercase / `0.18em` |
| Metric Value (KPI) | DM Sans / JetBrains Mono | `1.25rem – 1.875rem` (20–30px) | 600–700 | `1.0`, `tabular-nums` |
| Code / Technical | JetBrains Mono (`var(--font-jetbrains-mono)`) | `0.875em` | 400–500 | `1.5` |

> Note: Inherited DS specifies `Fraunces` for editorial hero display and `Inter` for UI; Impulso intentionally uses sans-only `DM Sans` for athletic clarity. Confirm whether to adopt `Inter` or keep `DM Sans` at DS governance level.

---

## 5. Spacing, Grid & Layout

- **Base unit:** 4px (`0.25rem`) Tailwind scale.
- **App shell:** Fixed left sidebar on `lg+` (`256px` expanded / `96px` collapsed), sticky top header (`min-h-[72px]`), scrollable `<main>` with `pb-16` bottom clearance for floating cookie button.
- **Mobile navigation:** Sticky top bar (`73px`) + full-height slide-over menu.
- **Content padding:** `p-3 sm:p-4 lg:px-6`.
- **Dashboard grid:**
  - Hero Action Hub: 2-column split on `lg+` (`1.35fr` copy/CTA + `0.9fr` 3-metric cluster).
  - KPI Strip: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-5`.
  - Quick Actions: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`.
  - Coaching & Reminders Split: `grid-cols-1 xl:grid-cols-[1.2fr_0.95fr]`.

---

## 6. Border Radius, Elevation & Motion

| Element | Radius | Border | Shadow / Elevation |
| --- | --- | --- | --- |
| Primary Card / Hero | `rounded-2xl` / `rounded-3xl` (16–24px) | `1px solid` semantic border (avoid `border-0` in dark) | Light: subtle shadow; Dark: surface contrast + `1px` border |
| Buttons | `rounded-2xl` (16px) | `1px solid` for secondary/outline | Rest flat; hover lift `-1px` (`ui-motion-button`) |
| Inputs | `rounded-xl` (12px) | `1px solid var(--border)` (target ≥3:1 control border) | None; focus ring visible |
| Badges / Pills | `rounded-full` | Subtle tonal border | None |
| Status Flag Trigger | `999px` (24px visual, 44px hit area) | `1px solid var(--_border)` | Out-of-flow floating bubble (`z-index: 35`) |

**Motion:** Cubic bezier `(0.22, 1, 0.36, 1)`, `180ms`. Defined by `.ui-motion-card`, `.ui-motion-button`, `.ui-motion-frame` in `app/globals.css`. Full opt-out under `@media (prefers-reduced-motion: reduce)`.

---

## 7. Core Components (Dashboard & Shared Shell)

- **Navigation (`components/navigation.tsx`):** Brand medallion + collapsible link rail (`Inicio`, `Nutrición`, `Generar entrenamiento`, `Ejercicios`, `Progreso`, `Logros`, `Planes de salud`).
- **DashboardHeader (`components/dashboard-header.tsx`):** Personalized greeting, subtitle, theme cycle button, ES/EN selector, user menu.
- **Action Hub Hero (`components/dashboard-content.tsx`):** Eyebrow pill + weekly target badge + main action headline + single primary CTA + 3 adherence mini-cards (`Perfil`, `Adherencia semanal`, `Registro nutricional`).
- **KPI Stat Cards:** 5 concise cards (`Entrenamientos totales`, `Tiempo medio`, `Récords personales`, `Este mes`, `Nutrición hoy`) with Lucide icon + tabular value + context label.
- **Quick Action Cards:** 4 navigation cards (`Iniciar entrenamiento`, `Biblioteca de ejercicios`, `Ver progreso`, `Nutrición`) — target: clean neutral surface with colored icon accent instead of rainbow gradient backgrounds.
- **Reminders & Nudges Panel:** 4 toggleable reminder categories + time input + save button + priority-badged actionable nudges with dismiss action.
- **Latest AI Recommendation Card:** Summary, bullet reasons, 3 explanation signals, adjustment callout, next-best-action CTA.
- **Recent Personal Records List:** Up to 5 rows with exercise name, date, weight badge, and `/progress` link.
- **Getting Started Panel:** Visible when `totalWorkouts === 0`; 4-step checklist + 2 action cards.

---

## 8. Interactive States

- **Default / Hover / Active:** Subtle lift (`-1px` to `-2px`) and border tint; never rely on scale transforms alone when showing incident flags.
- **Focus-visible:** Clear `2px` outline with `2px` offset using high-contrast `--ring` (visible in both themes).
- **Disabled / Loading:** `Loader2` spinner with translated status text; disabled buttons reduce opacity and block clicks.
- **Empty / Onboarding:** Action Hub switches copy to onboarding CTA; Getting Started card guides first workout and meal plan.
- **Toggle controls:** Must expose `aria-pressed` (reminder toggles) and `aria-current="page"` (active nav item).

---

## 9. Responsive Behavior

| Breakpoint | Shell | Dashboard Grid |
| --- | --- | --- |
| Mobile (`< 640px`) | Sticky top bar + slide-over menu | Single column stack; touch targets ≥44px |
| Tablet (`640px – 1023px`) | Sticky top bar + slide-over menu | KPI 2-col, Quick Actions 2-col, Hero mini-cards 3-col |
| Desktop (`≥ 1024px`) | Fixed sidebar (256px / 96px) + sticky header | KPI 5-col, Quick Actions 4-col, Hero 2-col split |
| Wide (`≥ 1280px`) | Fixed sidebar + full content | Reminders & AI Recommendation side-by-side (`1.2fr / 0.95fr`) |

---

## 10. Accessibility Requirements (WCAG 2.2 AA)

1. **Heading hierarchy:** Exactly one `<h1>` per page (page greeting or view title), followed by logical `<h2>` sections and `<h3>` card titles.
2. **Contrast:** Normal text ≥4.5:1; large text (≥18px bold / 24px) and non-text UI boundaries ≥3:1 in **both** light and dark themes.
3. **Touch targets:** All interactive buttons, nav items, and icon controls ≥44×44px (or `24×24px` visual with expanded hit area per `.ac-status-flag__trigger`).
4. **Form labeling:** Every `<input>` has an associated `<label htmlFor="...">` or `aria-label`.
5. **Keyboard & focus:** Full Tab/Shift+Tab navigation, visible `:focus-visible` indicator, Esc closes dialogs/drawers, semantic `<nav aria-label="...">` and `aria-current="page"`.
6. **Non-color cues:** Status badges, priority pills, and active toggles pair color with explicit text labels and/or icons.
7. **Motion safety:** Respect `prefers-reduced-motion: reduce`.
