# 07-statement-csv Specification

## Purpose

El CSV que `saldare-mastra` genera al finalizar el procesamiento de cada
extracto bancario: acceso de lectura desde el front (migración idempotente con
política de posesión sobre el bucket de exportaciones), previsualización
server-side con tope de filas configurable y descarga mediante signed URL,
disponibles solo tras un procesamiento exitoso.

## Requirements

### Requirement: Acceso de lectura al bucket de exportaciones

El sistema SHALL incluir una migración idempotente que garantice la existencia
del bucket privado de exportación de CSV y una política SELECT para usuarios
autenticados: solo SHALL poder leer los objetos `<documentId>.csv` cuyo
documento pertenezca a una company de sus organizaciones; los no miembros y el
rol anónimo SHALL ser rechazados. La escritura es exclusiva de la service-role
de `saldare-mastra`; el front no escribe.

#### Scenario: Lectura del propio CSV

- **WHEN** un usuario autenticado lee el objeto `<documentId>.csv` del bucket de exportaciones correspondiente a un documento de una de sus companies
- **THEN** la lectura es autorizada por la política

#### Scenario: Lectura de un CSV ajeno

- **WHEN** un usuario autenticado intenta leer el CSV de un documento cuya company pertenece a una organización de la que no es miembro
- **THEN** la lectura es rechazada por la política

#### Scenario: Reaplicar la migración

- **WHEN** la migración se aplica más de una veces
- **THEN** completa sin error y sin duplicar el bucket ni la política

### Requirement: Configuración del bucket de exportaciones

El front SHALL leer el nombre del bucket de exportación de CSV desde una
variable de entorno de servidor, usando `statement-exports` como valor por
defecto (el mismo default que utiliza `saldare-mastra`). La validación SHALL
ser diferida: ni el build ni los tests requieren la variable definida.

#### Scenario: Bucket por defecto

- **WHEN** la variable de entorno del bucket no está definida
- **THEN** la aplicación usa el bucket `statement-exports`

#### Scenario: Bucket configurado

- **WHEN** la variable de entorno define un nombre distinto
- **THEN** la lectura, la previsualización y la descarga apuntan a ese bucket

### Requirement: Previsualización server-side del CSV

El detalle del documento SHALL mostrar una previsualización del CSV en una
tabla con las columnas normalizadas `cuenta`, `fecha`, `descripcion`,
`referencia`, `debito`, `credito`, `saldo` y `categoria`, parseada en el
servidor, con las filas limitadas al tope de `CSV_PREVIEW_MAX_ROWS` (variable
de entorno de servidor, default `360`); al truncar, SHALL indicar cuántas
filas se muestran del total e invitar a descargar el CSV.

#### Scenario: Previsualización dentro del tope

- **WHEN** el documento está en `SUCCESS` y su CSV tiene menos filas que el tope configurado
- **THEN** la previsualización muestra todas las filas del CSV

#### Scenario: Previsualización truncada

- **WHEN** el CSV tiene más filas que el tope configurado
- **THEN** la previsualización muestra las primeras filas del tope y un mensaje con cuántas se muestran del total, invitando a descargar el CSV

#### Scenario: CSV sin movimientos

- **WHEN** el CSV contiene únicamente la fila de encabezado
- **THEN** la previsualización muestra un estado vacío

#### Scenario: Valor con separadores

- **WHEN** un valor del CSV viene entrecomillado y contiene comas, comillas dobles o saltos de línea
- **THEN** la previsualización muestra el valor decodificado, sin partirlo en columnas adicionales

### Requirement: Descarga del CSV

El detalle del documento SHALL ofrecer la descarga del CSV completo mediante
URL firmada del bucket de exportaciones, con el vencimiento por defecto de la
aplicación, con independencia del tope de la previsualización.

#### Scenario: Descarga del CSV

- **WHEN** el usuario descarga el CSV de un documento en estado `SUCCESS`
- **THEN** se descarga el archivo completo vía URL firmada

### Requirement: Disponibilidad del CSV según el estado

La previsualización y la descarga SHALL ofrecerse únicamente cuando el estado
del documento sea `SUCCESS`. Para `PENDING` o `RUNNING`, el detalle SHALL
indicar que el CSV estará disponible cuando el procesamiento finalice; para
`ERROR`, SHALL indicar que no se generó por el fallo del procesamiento.

#### Scenario: Documento en proceso

- **WHEN** el documento está en estado `PENDING` o `RUNNING`
- **THEN** no se muestran previsualización ni descarga, y se indica que el CSV estará disponible al finalizar el procesamiento

#### Scenario: Documento fallido

- **WHEN** el documento está en estado `ERROR`
- **THEN** no se muestran previsualización ni descarga, y se indica que el CSV no se generó por el fallo
