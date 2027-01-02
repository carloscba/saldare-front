# 04-ui-theme Specification

## Purpose

Toda la interfaz usa un theme de MUI generado con Material Design 3 desde una
única semilla de color (`SEED_COLOR`); el modo de color claro/oscuro/sistema se
persiste en una cookie, se resuelve en el servidor antes del primer paint (sin
FOUC) y se controla desde el menú de usuario.

## Requirements

### Requirement: Paleta tonal desde una única semilla

El sistema SHALL derivar la paleta tonal completa en modo claro y oscuro
(primary, secondary, tertiary, surface, containers, outline, error, etc.) desde
`SEED_COLOR` mediante `@material/material-color-utilities`;
`src/lib/theme/config.ts` SHALL ser la única fuente de la paleta y el layout, y
los componentes SHALL consumir el theme exportado en lugar de definir colores
propios.

#### Scenario: Cambio de la semilla

- **WHEN** se modifica `SEED_COLOR`
- **THEN** toda la paleta se regenera en modo claro y oscuro sin tocar valores sueltos

#### Scenario: Consumo del theme

- **WHEN** se renderiza cualquier componente
- **THEN** usa el theme exportado por `src/lib/theme/config.ts` a través del `ThemeProvider` de `ThemeRegistry`

### Requirement: Configuración de layout centralizada

El sistema SHALL tomar los aspectos principales del layout de `LAYOUT_CONFIG`
(alto de la barra superior, ancho de la navegación lateral y breakpoint mobile)
y las secciones de navegación de `SECTIONS`; modificar esos valores SHALL
ajustar toda la aplicación sin tocar los componentes.

#### Scenario: Cambio de layout

- **WHEN** se edita `LAYOUT_CONFIG` o `SECTIONS`
- **THEN** el shell (AppBar, Drawers y navegación) refleja los nuevos valores

### Requirement: Persistencia del modo de color en cookie

El sistema SHALL persistir el modo elegido (`light`, `dark` o `system`) en la
cookie `saldare-color-scheme` (`path=/`, vigencia de un año, `samesite=lax`)
mediante el `storageManager` de cookies del `ThemeProvider` de MUI; elegir una
opción en el menú de usuario SHALL escribir la cookie y el modo SHALL
restaurarse en visitas posteriores.

#### Scenario: Selección de tema oscuro

- **WHEN** se elige "Tema oscuro" en el menú de usuario
- **THEN** se escribe la cookie `saldare-color-scheme=dark` y la interfaz cambia a modo oscuro

#### Scenario: Restauración del modo

- **WHEN** el usuario vuelve con una cookie válida
- **THEN** la interfaz se renderiza en el modo persistido

### Requirement: Aplicación sin FOUC

El layout raíz SHALL aplicar en el servidor la clase de color scheme en `<html>`:
`dark` solo cuando hay una elección explícita de modo oscuro; en cualquier otro
caso `light` como base. Un script inline síncrono SHALL ejecutarse antes del
primer paint y aplicar la preferencia del sistema (`prefers-color-scheme:
dark`) cuando el modo sea `system` o no exista cookie válida.

#### Scenario: Modo oscuro explícito en servidor

- **WHEN** la cookie es `dark`
- **THEN** `<html>` se renderiza con la clase `dark` antes de la hidratación

#### Scenario: Preferencia del sistema en el primer paint

- **WHEN** no hay cookie (o el modo es `system`) y el sistema operativo prefiere oscuro
- **THEN** el script inline aplica la clase `dark` antes del primer paint

#### Scenario: Cookie inválida

- **WHEN** la cookie tiene un valor distinto de `light`, `dark` o `system`
- **THEN** se trata como "sin elección" y se usa el modo del sistema
