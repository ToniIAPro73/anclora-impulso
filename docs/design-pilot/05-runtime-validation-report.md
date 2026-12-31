# Informe de Validación Runtime — `/dashboard` de Anclora Impulso

> **Fecha:** 2026-12-31 · **Commit base:** `7c7fdf26652cd62ad92a61e999b007fbe99d52a8`
> **Resultado:** `PASS_WITH_GAPS` (interfaz real validada en 8/8 vistas con API sintética aislada; backend Express/PostgreSQL no levantado contra Neon remoto por seguridad).

---

## 1. Entorno utilizado

- **Frontend:** Next.js `14.2.16` build de producción (`npx next start -p 3008`).
- **Backend:** Vive en `anclora-impulso/backend/` (Express + Prisma + PostgreSQL, `PORT=3001`). Su `.env` apunta a una base remota de Neon (`ep-lingering-paper-agjnrga3-pooler.c-2.eu-central-1.aws.neon.tech/neondb`); `backend/.env.test.local` apunta a Postgres local `127.0.0.1:54329`, no levantado en este host (`pg_isready` no instalado).
- **Aislamiento de datos:** No se conectó ni escribió nada en Neon ni en producción. Playwright interceptó `**/api/**` (`page.route`) y sirvió respuestas sintéticas consistentes para `/auth/me`, `/profile`, `/progress/complete`, `/workouts`, `/engagement/nudges`, `/nutrition/summary` y `/nutrition/meal-plans`.
- **Autenticación:** Sin bypass en código de producción. `AuthProvider` y `ProtectedDashboardPage` ejecutaron su flujo real contra `/auth/me` interceptado en pruebas con un usuario sintético (`Carlos Mendoza`, `qa.synthetic@example.invalid`).
- **Navegador:** Chromium headless vía `@playwright/test` `1.62.1`.

---

## 2. Matriz de capturas runtime (8/8 vistas)

Todas guardadas en `docs/design-pilot/evidence/runtime/` (separadas de las capturas de Stitch):

| Tema | Desktop (`1440×900`) | Tablet (`768×1024`) | Móvil (`390×844`) | Móvil reducido (`375×812`) |
| --- | --- | --- | --- | --- |
| **Claro** | [dashboard-light-1440x900.png](evidence/runtime/dashboard-light-1440x900.png) (`overflow: false`) | [dashboard-light-768x1024.png](evidence/runtime/dashboard-light-768x1024.png) (`overflow: false`) | [dashboard-light-390x844.png](evidence/runtime/dashboard-light-390x844.png) (`overflow: false`) | [dashboard-light-375x812.png](evidence/runtime/dashboard-light-375x812.png) (`overflow: false`) |
| **Oscuro** | [dashboard-dark-1440x900.png](evidence/runtime/dashboard-dark-1440x900.png) (`overflow: false`) | [dashboard-dark-768x1024.png](evidence/runtime/dashboard-dark-768x1024.png) (`overflow: false`) | [dashboard-dark-390x844.png](evidence/runtime/dashboard-dark-390x844.png) (`overflow: false`) | [dashboard-dark-375x812.png](evidence/runtime/dashboard-dark-375x812.png) (`overflow: false`) |

Datos estructurados completos: [runtime-audit-results.json](evidence/runtime/runtime-audit-results.json).

---

## 3. Verificaciones automáticas y manuales de accesibilidad

- **Semántica en 8/8 vistas:** `h1: 1`, `h2: 1`, `<nav aria-label="Navegación principal">`, `aria-current="page": 1`, `aria-pressed: 4`, `<label for="reminder-time">` vinculado a `#reminder-time`.
- **Contraste efectivo renderizado (medido en DOM):**
  - Modo claro: nav activo `#FFFFFF` sobre `#C2410C` (**5.18:1**), CTA hero (**5.18:1**), badge recordatorio activo (**5.18:1**).
  - Modo oscuro: `<h1>` header (**16.87:1**), `<h2>` hero (**16.87:1**), nav activo `#1A1C2B` sobre `#FF6A00` (**5.87:1**), CTA hero (**5.87:1**), badge recordatorio activo (**5.87:1**).
- **Objetivos táctiles (`≥44px`):** `0` botones/enlaces pequeños en cabecera, navegación y contenido principal de `/dashboard`. Únicos 5 elementos `<44px` detectados: enlaces inline de `LegalFooter` (`16px`: *Términos del servicio*, *Política de privacidad*, *Aviso legal*, *hola@anclora.com*, *Cookies*).
- **Teclado (desktop claro, `scripts/runtime-dashboard-qa.mjs`):**
  - Primer foco `Tab`: botón *Contraer sidebar*.
  - `Space` sobre toggle `button[aria-pressed]` conmutó correctamente `"true"` → `"false"`.
  - `Enter` sobre selector de idioma (`header button[aria-haspopup="menu"]`): `menuOpened: true`, `triggerStateOpen: "open"`.
  - `Escape`: `menuClosedAfterEsc: true`, `triggerStateClosed: "closed"`, `focusReturnedToTrigger: true`.
  - `Tab` posterior: foco pasó correctamente a `button[data-testid="user-menu"]`.
- **Consola y red (separando avisos CSP de errores):**
  - Sin errores JS de la aplicación ni de React.
  - Único `404` detectado (8/8 vistas): `http://localhost:3008/_vercel/insights/script.js` — script de `@vercel/analytics` inyectado en build de producción que solo sirve la plataforma Vercel (no es un activo roto de Impulso).
  - Aviso CSP preexistente (`8/8`): `upgrade-insecure-requests` ignorado en cabecera `Content-Security-Policy-Report-Only`.

---

## 4. Hallazgos visuales detectados y resueltos

1. **Tablet `768×1024` (claro y oscuro) — CORREGIDO Y VERIFICADO:** la 5.ª tarjeta KPI (*Nutrición Hoy*) quedaba huérfana a media anchura en la fila 3 de `sm:grid-cols-2`. Se aplicó `sm:col-span-2 lg:col-span-1` en `components/dashboard-content.tsx` y se re-capturaron las 8 vistas: ahora ocupa toda la fila en tablet y mantiene las 5 columnas en desktop (`1440×900`) sin overflow ni regresiones.
2. **Jerarquía visual general:** mejora drástica frente al diseño previo con gradientes arcoíris. El medallón oficial `BrandLogo` se renderiza con nitidez en desktop, tablet y móvil en ambos temas.

---

## 5. Reproducibilidad (`scripts/runtime-dashboard-qa.mjs`)

```bash
pnpm build
npx next start -p 3008 &
SERVER_PID=$!
node scripts/runtime-dashboard-qa.mjs
kill "$SERVER_PID"
```

- Genera las 8 capturas PNG y `runtime-audit-results.json` en `docs/design-pilot/evidence/runtime/`.
- API sintética aislada (`page.route`); **no** sustituye una integración real con PostgreSQL.

---

## 6. Limitaciones pendientes

- No se ejecutó integración con PostgreSQL real (`127.0.0.1:54329` no escucha en este host; se evitó Neon remoto).
- No se ejecutó `@axe-core/playwright` porque no está instalado como dependencia del proyecto (no se añadieron dependencias nuevas).
