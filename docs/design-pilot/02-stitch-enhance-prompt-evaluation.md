# Evaluación real de Stitch y `enhance-prompt`

> **Fecha:** 2026-12-31 · **Proyecto Stitch privado:** `projects/9942380405785799820` (`Anclora Impulso Dashboard Pilot`)
> **Design System asset creado desde `DESIGN.md`:** `assets/3d48935cd9664faeb362fd6756b9091f`
> **Pantalla generada:** `projects/9942380405785799820/screens/922d59b4c38947c1a0c76b00a30d8f56`

---

## 1. Disponibilidad real de `enhance-prompt`

- **Resultado:** `enhance-prompt` **NO está disponible** como herramienta independiente en el servidor MCP `stitch` instalado en Antigravity ni como skill local.
- **Herramientas verificadas en `~/.gemini/antigravity/mcp/stitch/`:** `apply_design_system`, `create_design_system`, `create_design_system_from_design_md`, `create_project`, `delete_project`, `download_file`, `edit_screens`, `generate_screen_from_text`, `generate_variants`, `get_project`, `get_screen`, `list_design_systems`, `list_projects`, `list_screens`, `update_design_system`, `update_project`, `update_screen`, `upload_design_md`.
- **No se simuló `enhance-prompt`.** En su lugar, se ejecutó el flujo real completo de Stitch:
  1. `create_project` → proyecto privado aislado.
  2. `upload_design_md` → subida del `DESIGN.md` real de Impulso (`16.160` bytes base64).
  3. `create_design_system_from_design_md` → asset reusable generado en 31s.
  4. `generate_screen_from_text` → generación de pantalla en 2m8s **y captura del prompt expandido internamente por Stitch** (`figaro_agent`), guardado sin alterar en `evidence/stitch-internal-prompt.txt`.

---

## 2. Prompt original enviado a Stitch

Se envió un prompt estructurado en español (datos sintéticos únicamente, cero credenciales ni datos personales) que incluyó:
- Objetivo funcional ("next-best-action first").
- Usuarios/tareas principales y estructura exacta de `/dashboard` (sidebar, header, hero, 5 KPIs, 4 acciones rápidas, recordatorios/avisos, recomendación IA, récords recientes).
- Restricciones de `DESIGN.md` (sin gradientes arcoíris, sin emojis, `DM Sans` + `JetBrains Mono`, Lucide).
- Requisitos WCAG 2.2 AA (`#FF6A00` con `#1A1C2B` o `#C2410C` con `#FFFFFF`, `<h1>` único, `<label>`, `min-h-[44px]`).
- Modo claro prioritario, desktop 1440px.

---

## 3. Prompt expandido internamente por Stitch (`stitch-internal-prompt.txt`)

El texto completo (4.470 caracteres) está guardado en [evidence/stitch-internal-prompt.txt](evidence/stitch-internal-prompt.txt).

### Diferencias relevantes observadas

| Aspecto | Prompt original | Prompt expandido por Stitch (`figaro_agent`) |
| --- | --- | --- |
| Especificación visual de lienzo y bordes | "superficie blanca limpia con borde 1px slate" | Concretó hex exactos (`#F8FAFC`, `#FFFBF7`, `#E2E8F0`, `#FFFFFF`, `#475569`) |
| Estado activo de navegación | "indicador aria-current claro y alto contraste" | Añadió receta concreta: fondo tonal naranja suave + texto/borde izquierdo `#C2410C` |
| Cápsulas de iconos en acciones rápidas | "cápsula tonal accesible" | Asignó pares exactos: `#FFF7ED` + `#C2410C`, `#ECFDF5` + `#047857` |
| Semántica ARIA | Mencionó `aria-current` y etiqueta explícita | Explicitó `aria-pressed` en los 4 toggles y `<label>` explícito con borde ≥3:1 |
| Jerarquía de encabezados | `<h1>` + `<h2>` + `<h3>` | Mapeó explícitamente qué sección lleva `<h2>` ("Acciones rápidas", "Recordatorios y avisos", "Última recomendación de IA", "Récords personales recientes") y `<h3>` |
| Badge de prioridad | "borde + texto explícito" | Concretó `#92400E` sobre `#FEF3C7` |
| Micro-copy y ejemplos | 3 señales y 3 récords | Añadió textos cortos concretos para las mini-tarjetas ("3 de 4 sesiones", "5 de 7 días") |

---

## 4. Artefactos visuales descargados de Stitch

- **Desktop — Modo claro (2560×3832):** [evidence/stitch-dashboard-light.png](evidence/stitch-dashboard-light.png) · [evidence/stitch-dashboard-light.html](evidence/stitch-dashboard-light.html) (`922d59b4c38947c1a0c76b00a30d8f56`)
- **Desktop — Modo oscuro (2560×3832):** [evidence/stitch-dashboard-dark.png](evidence/stitch-dashboard-dark.png) · [evidence/stitch-dashboard-dark.html](evidence/stitch-dashboard-dark.html) (`5aebd381570b40d887d5c6e0ccc75026`)
- **Móvil — Modo oscuro (780×6080, original Stitch):** [evidence/stitch-dashboard-mobile-dark.png](evidence/stitch-dashboard-mobile-dark.png) · [evidence/stitch-dashboard-mobile-dark.html](evidence/stitch-dashboard-mobile-dark.html) (`afd302aca70a4edbaa36e10d6298651d`)
- **Móvil — Modo oscuro (corrección local verificada a 375px y 390px):** [evidence/stitch-dashboard-mobile-dark-fixed.html](evidence/stitch-dashboard-mobile-dark-fixed.html) · [evidence/local-mobile-dark-fixed-375.png](evidence/local-mobile-dark-fixed-375.png) · [evidence/local-mobile-dark-fixed-390.png](evidence/local-mobile-dark-fixed-390.png) *(cambios locales, no regenerados por Stitch: `aria-current="page"`, `aria-pressed` en 4 toggles, `BrandLogo` oficial `/anclora-impulso.png` e icono SVG Lucide `arrow-right` en sustitución de `->`)*
- **Respuesta textual de Stitch (generación inicial):** [evidence/stitch-response.md](evidence/stitch-response.md)

---

## 5. Observaciones sobre la utilidad real

**Qué aporta valor:**
- `upload_design_md` + `create_design_system_from_design_md` **sí funciona en Antigravity** y traduce `DESIGN.md` en tokens estructurados reutilizables entre pantallas.
- Stitch respetó fielmente las restricciones duras de accesibilidad: `1 <h1>`, `aria-current="page"`, `4 aria-pressed`, `<label for="preferred-time">`, `36` controles `min-h-[44px]`, `0` emojis, `0` gradientes arcoíris, y usó `#FF6A00` + `#1A1C2B` (5.87:1) y `#C2410C` + `#FFFFFF` (5.18:1).
- La calidad visual frente al dashboard actual supone un salto muy claro hacia SaaS premium sobrio y mantenible.

**Fricciones / límites detectados:**
- **`enhance-prompt` no existe como tool standalone en MCP**: el usuario no puede invocarlo por separado para revisar y editar el prompt antes de pagar el tiempo de generación (2m8s).
- **Inconsistencia interna de metadata**: aunque el PNG y el HTML salieron correctamente en **modo claro**, el JSON de `theme` devuelto por Stitch marcó `colorMode: "DARK"` (`#101221`).
- **Activos de marca propios**: Stitch sustituyó el medallón real `BrandLogo` por un icono circular naranja con rayo genérico.
- **Invención menor no pedida**: añadió un bloque *"ESTADO DEL SISTEMA · IA Coach sincronizado"* al pie de la sidebar.
