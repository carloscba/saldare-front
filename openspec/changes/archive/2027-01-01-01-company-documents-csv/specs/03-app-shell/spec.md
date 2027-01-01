# Spec Delta

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Secciones de negocio como placeholder

**Reason**: Las secciones `/documentos`, `/movimientos` y `/exportaciones`
dejan de existir como placeholders: los documentos se navegan bajo cada
company (capability `06-company-documents`), el CSV se previsualiza y descarga
en el detalle del documento (capability `07-statement-csv`) y los movimientos
no tienen fuente de datos actual (`saldare-mastra` no los persiste en
Supabase).

**Migration**: `/documentos` se reemplaza por `/empresas` y
`/empresas/[companyId]`; `/exportaciones` se reemplaza por la descarga de CSV
en el detalle del documento; `/movimientos` volverá en un cambio futuro que
agregue persistencia y vista de movimientos.

## ADDED Requirements

### Requirement: Sección configuración como placeholder

La ruta `/configuracion` SHALL existir dentro del shell y mostrar un
placeholder con título y descripción; su funcionalidad de negocio (preferencias)
se construirá en cambios futuros de OpenSpec.

#### Scenario: Sección configuración

- **WHEN** un usuario autenticado visita `/configuracion`
- **THEN** se muestra el placeholder "Configuración" con su descripción
