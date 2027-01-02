# 06-company-documents Specification

## Purpose

Navegación y lectura de las companies a las que pertenece el usuario
autenticado y de los documentos de extractos bancarios de cada una: lista de
companies (la organización es invisible), documentos por company con su estado
de procesamiento y detalle del procesamiento (paso, páginas, fecha de
creación), en las rutas `/empresas...` del shell. La ruta de company además
de la navegación y la lectura incluye el control de subida de extractos
(capability `08-document-upload`).

## Requirements

### Requirement: Companies del usuario

El sistema SHALL mostrar al usuario autenticado únicamente las companies de
las organizaciones a las que pertenece, con arreglo al row level security de
la tabla `companies`, y SHALL NOT mostrar en la interfaz el nombre ni ningún
dado de la organización. Si el usuario pertenece a varias organizaciones, la
lista SHALL ser la unión de las companies de todas ellas, sin agrupar por
organización (los nombres de company son globalmente únicos).

#### Scenario: Usuario ve sus companies

- **WHEN** un usuario autenticado miembro de una organización abre la sección de companies
- **THEN** ve las companies de esa organización y en ninguna parte se muestra el nombre de la organización

#### Scenario: Usuario en varias organizaciones

- **WHEN** un usuario autenticado miembro de varias organizaciones abre la sección de companies
- **THEN** ve en una sola lista la unión de las companies de todas sus organizaciones

#### Scenario: Companies ajenas invisibles

- **WHEN** una company pertenece a una organización de la que el usuario no es miembro
- **THEN** esa company no aparece en ninguna lista ni en la navegación

### Requirement: Ruta de lista de companies

La ruta `/empresas` SHALL existir dentro del shell y mostrar las companies
del usuario con su nombre; seleccionar una company SHALL navegar a
`/empresas/[companyId]`. La lista SHALL mostrarse siempre, aunque el usuario
tenga una sola company (sin redirección automática).

#### Scenario: Visita a /empresas

- **WHEN** un usuario autenticado visita `/empresas`
- **THEN** se muestra la lista de sus companies con acceso a cada una

#### Scenario: Company única

- **WHEN** el usuario tiene una sola company
- **THEN** `/empresas` muestra igualmente la lista, sin redirigir a su detalle

### Requirement: Documentos de la company

La ruta `/empresas/[companyId]` SHALL existir dentro del shell y listar los
documentos de esa company con su nombre, estado de procesamiento y fecha de
creación, del más reciente al más antiguo. Si el `companyId` de la ruta no
corresponde a una company de las organizaciones del usuario, la página SHALL
mostrar un estado de no disponible sin revelar datos.

#### Scenario: Listado de documentos

- **WHEN** un usuario autenticado visita `/empresas/[companyId]` de una de sus companies
- **THEN** ve los documentos de esa company con nombre, estado y fecha de creación, ordenados del más reciente al más antiguo

#### Scenario: Company ajena a la organización

- **WHEN** el `companyId` de la ruta no corresponde a una company de las organizaciones del usuario
- **THEN** la página muestra un estado de no disponible sin revelar datos de la company

#### Scenario: Company sin documentos

- **WHEN** la company existe pero no tiene documentos
- **THEN** el listado muestra un estado vacío

### Requirement: Detalle de procesamiento del documento

La ruta `/empresas/[companyId]/documentos/[docId]` SHALL mostrar el detalle
de procesamiento del documento: su estado de ciclo de vida (`PENDING`,
`RUNNING`, `SUCCESS`, `ERROR`), el paso actual con una etiqueta legible en
español, la cantidad de páginas y la fecha de creación. El detalle SHALL NOT
incluir el contenido parseado (`markdown`) del documento, y para el estado
`ERROR` SHALL indicar que el procesamiento falló sin mostrar un motivo (no
existe detalle de error almacenado).

#### Scenario: Detalle de documento exitoso

- **WHEN** el usuario visita el detalle de un documento en estado `SUCCESS`
- **THEN** se muestra el estado, el paso con su etiqueta legible, la cantidad de páginas y la fecha de creación

#### Scenario: Error sin motivo

- **WHEN** el documento está en estado `ERROR`
- **THEN** el detalle muestra el estado fallido sin motivo de error

#### Scenario: Paso desconocido

- **WHEN** el `step` del documento no corresponde a ninguna etiqueta conocida del workflow de procesamiento
- **THEN** el detalle muestra el valor crudo del paso
