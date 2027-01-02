# 03-app-shell Specification

## Purpose

La interfaz del usuario autenticado: barra superior fija con la identidad de
Saldare y el menú de usuario, navegación lateral renderizada desde la
configuración central `SECTIONS` (rail permanente o Drawer modal según el
viewport), dashboard post-login y las secciones de negocio (documentos,
movimientos, exportaciones, configuración), que actualmente actúan como
placeholders a la espera de cambios futuros.

## Requirements

### Requirement: Barra superior fija

El sistema SHALL mostrar un `AppBar` fijo con la identidad de Saldare (logo y
nombre) a la izquierda y el menú de usuario al extremo derecho; su alto SHALL
provenir de `LAYOUT_CONFIG.appBarHeight`.

#### Scenario: Render del shell

- **WHEN** se renderiza cualquier ruta dentro de `(shell)`
- **THEN** la barra superior muestra la identidad de Saldare y el menú de usuario

### Requirement: Navegación responsive desde configuración central

El sistema SHALL renderizar la navegación lateral a partir de `SECTIONS` (id,
etiqueta, href e ícono): rail permanente en tablet/desktop (viewport ≥
`LAYOUT_CONFIG.mobileBreakpoint`) y hamburguesa más Drawer modal en mobile. La
sección que coincide con la ruta actual SHALL resaltarse con
`aria-current="page"`; navegar desde el Drawer mobile SHALL cerrarlo. La
entrada `Empresas` SHALL poder expandirse con las companies del usuario,
obtenidas en el servidor para su sesión actual.

#### Scenario: Rail permanente en desktop

- **WHEN** el viewport está en el breakpoint de desktop o superior
- **THEN** el Drawer permanente muestra todas las secciones de `SECTIONS`

#### Scenario: Drawer modal en mobile

- **WHEN** el viewport está por debajo del breakpoint mobile y se presiona la hamburguesa
- **THEN** se abre el Drawer temporal con las secciones, y se cierra al navegar

#### Scenario: Sección activa

- **WHEN** la ruta actual coincide con una sección (o está dentro de su ruta)
- **THEN** esa sección se resalta con `aria-current="page"`

#### Scenario: Companies del usuario en la navegación

- **WHEN** el shell se renderiza para un usuario autenticado
- **THEN** la entrada `Empresas` muestra como ítems hijo las companies del usuario, cada una navegando a la ruta de su company, sin mostrar la organización a la que pertenecen

#### Scenario: Company activa

- **WHEN** la ruta actual está dentro de la ruta de una company del usuario (sus documentos o el detalle de un documento)
- **THEN** el ítem de esa company se resalta con `aria-current="page"` y la entrada `Empresas` permanece expandida

### Requirement: Menú de usuario

El sistema SHALL mostrar un menú de usuario con avatar (dos primeros caracteres
del email en mayúsculas; `?` si no hay email), el email de la cuenta, el control
de tema (claro/oscuro/sistema, marcando el activo) y la opción "Cerrar sesión"
que ejecuta `signOut`.

#### Scenario: Abrir el menú

- **WHEN** se hace clic en el avatar de la barra superior
- **THEN** se abre el menú con la cuenta, las tres opciones de tema y cerrar sesión

#### Scenario: Logout desde el menú

- **WHEN** se elige "Cerrar sesión"
- **THEN** el menú se cierra y se ejecuta `signOut` (redirección a `/login`)

### Requirement: Dashboard post-login

La ruta `/dashboard` SHALL mostrar como landing una tarjeta con el email del
usuario de la sesión y un botón "Cerrar sesión".

#### Scenario: Dashboard autenticado

- **WHEN** un usuario autenticado visita `/dashboard`
- **THEN** se muestra su email y el botón de cerrar sesión

### Requirement: Sección configuración como placeholder

La ruta `/configuracion` SHALL existir dentro del shell y mostrar un
placeholder con título y descripción; su funcionalidad de negocio (preferencias)
se construirá en cambios futuros de OpenSpec.

#### Scenario: Sección configuración

- **WHEN** un usuario autenticado visita `/configuracion`
- **THEN** se muestra el placeholder "Configuración" con su descripción
