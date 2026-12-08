# Checklist de validación — Pantalla de acceso (2026-12-08)

> Se sobrescribe en cada entrega; el historial queda en Git.

**Repositorio:** anclora-impulso · **Rama:** development · Sin cambios de datos ni migraciones.

## 1. Qué cambia
- Tarjeta según contrato 1.6.0; botón de tema e idioma en las pantallas de acceso.
- El botón de Identity se traduce; «Google/Gmail» pasa a «Google».

## 2. Ya comprobado por el agente
| Comprobación | Resultado |
| --- | --- |
| typecheck, lint, Jest (243), build | PASS |
| Local: 8 tamaños, todos los idiomas, estado de error, solapamientos (72, ambos productos) | PASS |
| Botón de tema oscuro → claro → sistema y persistencia | PASS |

## 3. NOT_RUN
Dispositivos físicos, Safari y Firefox.

## 4. Para Toni
Recargar la pantalla de acceso en el portátil: sin scroll, botón de tema e idioma arriba a la derecha.
