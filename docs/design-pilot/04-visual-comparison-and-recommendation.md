# Comparación Visual y Recomendación Final sobre Stitch en AOS

> **Fecha:** 2026-12-31 · **Estado final del piloto:** `PASS_WITH_GAPS`
> **Pantalla comparada:** `/dashboard` de `anclora-impulso` (modo claro, desktop, datos sintéticos).

---

## 1. Comparación diseño actual vs propuesta Stitch

| Criterio | Diseño actual (código real) | Propuesta Stitch (`DESIGN.md` + generación) | Conclusión |
| --- | --- | --- | --- |
| **Jerarquía visual** | Hero, KPIs y 4 cards arcoíris compiten por la atención; no existe `<h1>` | `<h1>` claro en header, Hero *next-best-action* dominante con 1 CTA naranja, KPIs discretos y cards neutras | **Mejora clara (Stitch)** |
| **Legibilidad** | Texto blanco/pastel sobre gradientes de baja luminancia (1.99–3.96:1) | Superficies `#FFFFFF`, texto `#1A1C2B` / `#475569`, cifras `JetBrains Mono` `tabular-nums` | **Mejora clara (Stitch)** |
| **Accesibilidad** | 8 hallazgos WCAG 2.2 AA (3 altos: contraste, `<h1>`, `<label>` sin `htmlFor`) | Cumple semántica (`1 h1`, `aria-current`, `4 aria-pressed`, `<label for>`), `min-h-[44px]` y contraste AA en CTAs | **Mejora sustancial (Stitch)** |
| **Coherencia con Anclora** | Medallón real `BrandLogo`, pero colisión `#C07860` y canvas oscuro divergente del DS | Respeta `DESIGN.md`, sin emojis ni arcoíris, pero **sustituye `BrandLogo` por un icono genérico** y añade widget no pedido en sidebar | **Empate con ajustes necesarios** |
| **Usabilidad** | Botones compactos de `28–32px`, toggles sin estado ARIA explícito | Todos los controles ≥44px, acciones y estados bien etiquetados; pendiente validar interacción real | **Mejora verificable en estático** |
| **Responsive** | Layout responsive completo (`sm/md/lg/xl`) implementado en producción | Desktop claro + Desktop oscuro + Móvil oscuro estáticos (layout móvil bien resuelto: 2×2 KPIs + lista compacta de acciones; sin tablet) | **Mejora visual en móvil; validar interacción y tablet** |
| **Mantenibilidad** | Gradientes y colores Tailwind hardcodeados mezclados con tokens CSS | Alinea el diseño a tokens semánticos claros y documentados en `DESIGN.md` | **Mejora potencial (si se refactoriza a tokens)** |

---

## 2. Limitaciones honestas de la evaluación

1. **No hay captura runtime autenticada del `/dashboard` real** en modo claro/oscuro desktop/móvil porque `ProtectedDashboardPage` requiere sesión activa contra el backend separado (`NEXT_PUBLIC_API_URL=http://localhost:3001/api`), que no está levantado en este entorno. No se desactivó la autenticación ni se expusieron credenciales. Las validaciones ejecutadas sobre la app real incluyen Jest/RTL, TypeScript, ESLint y build de producción; la inspección visual real con `agent-browser` se ejecutó sobre la variante móvil corregida (`local-mobile-dark-fixed-375.png` y `local-mobile-dark-fixed-390.png`).
2. **Las propuestas Stitch son estáticas (HTML + PNG)** (desktop claro, desktop oscuro y móvil oscuro); la variante móvil corregida (`stitch-dashboard-mobile-dark-fixed.html`) es una corrección **local** verificada sin overflow a 375px y 390px.
3. **`enhance-prompt` no está expuesto como herramienta MCP independiente** en el entorno actual; se evaluó la expansión interna real de `generate_screen_from_text` (`figaro_agent`).
4. **Metadata inconsistente en Stitch**: en la vista clara, el JSON etiquetó `theme.colorMode: "DARK"`; en la vista móvil oscura original se perdieron `aria-current`, `aria-pressed`, `BrandLogo` e icono flecha (corregidos localmente preservando el original).
5. **Bloque IA no solicitado**: el bloque *"ESTADO DEL SISTEMA · IA Coach sincronizado"* aparece en la sidebar desktop de Stitch (no en el móvil ni en la app real). La tarjeta *"Última recomendación de IA"* sí es una funcionalidad existente de `/dashboard` (`latestRecommendation`).

---

## 3. Recomendación final: ¿adoptar Stitch y `DESIGN.md` en AOS?

**Recomendación: ADOPTAR `DESIGN.md` y el flujo Stitch con ajustes (NO a ciegas).**

1. **Sí merece la pena incorporar `DESIGN.md` por producto** en el ecosistema Anclora:
   - Hace explícita la herencia frente a `anclora-design-system` y visibiliza de inmediato divergencias reales (como la colisión `#C07860`, el canvas oscuro distinto o `tailwind v3.4` vs `v4.1.9` en el inventario).
   - Sirve como contrato legible por humanos y por herramientas de diseño IA.
2. **Sí merece la pena usar Stitch MCP (`upload_design_md` → `create_design_system_from_design_md` → `generate_screen_from_text`) como herramienta de ideación y rediseño visual**, siempre bajo estas **guardas obligatorias**:
   - Enviar solo datos sintéticos (nunca credenciales ni datos reales).
   - No copiar código HTML generado directamente a producción: extraer estructura, tokens y decisiones de jerarquía sobre los componentes reales del repo (`shadcn/ui` / `@anclora/design-system`).
   - Revisar y restaurar siempre los activos de marca oficiales (`BrandLogo` medallón) y descartar bloques inventados por Stitch.
   - Complementar con validación real de teclado, responsive y modo oscuro antes de promover a producción.
3. **Estado de cierre del piloto (2026-12-31):**
   - **Completado en `anclora-impulso`:** `A11Y-01..08` implementados en código, gradientes arcoíris reemplazados por tarjetas neutras, colisión `#C07860` mitigada en `.dark --accent`, `--destructive-foreground` corregido, propuesta móvil corregida localmente y verificada a 375/390px con `agent-browser`, test `dashboard-accessibility.test.tsx` añadido.
   - **Pendiente fuera de este commit:** adjudicar en Governance/DS el fondo oscuro (`#1A1C2B` vs `#1d130d`), actualizar `ecosystem-adoption.inventory.json` (`tailwind: "v4.1"`), y capturar `/dashboard` real autenticado en modo claro/oscuro con el backend `3001` activo.
