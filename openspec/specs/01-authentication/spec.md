# 01-authentication Specification

## Purpose

Identidad del usuario: creación de cuenta con confirmación por email, inicio de
sesión con email y contraseña, cierre de sesión y manejo de la sesión vía
Supabase Auth. Las mutaciones de sesión solo ocurren mediante Server Actions; la
confirmación por email y el callback PKCE ocurren en las rutas públicas
`/auth/*`; las redirecciones post-autenticación son siempre internas y seguras
(sin open redirects).

## Requirements

### Requirement: Inicio de sesión con email y contraseña

El sistema SHALL permitir iniciar sesión con email y contraseña mediante la
Server Action `signIn`: con campos faltantes SHALL retornar el error `Email y
contraseña son obligatorios.` sin llamar a Supabase; con éxito SHALL redirigir a
`/dashboard`; con credenciales inválidas SHALL mostrar el mensaje de error
devuelto por Supabase en el formulario sin redirigir.

#### Scenario: Login exitoso

- **WHEN** `signIn` recibe un email y una contraseña válidos
- **THEN** Supabase crea la sesión y el usuario es redirigido a `/dashboard`

#### Scenario: Campos faltantes

- **WHEN** `signIn` recibe email o contraseña vacíos
- **THEN** retorna `{ error: 'Email y contraseña son obligatorios.' }` sin llamar a Supabase

#### Scenario: Credenciales inválidas

- **WHEN** `signIn` recibe credenciales rechazadas por Supabase
- **THEN** retorna el mensaje de error de Supabase y el formulario lo muestra (`role="alert"`) sin redirigir

### Requirement: Registro de cuenta con confirmación por email

El sistema SHALL permitir registrar una cuenta mediante la Server Action
`signUp`, solicitando a Supabase el envío del email de confirmación a
`${origin}/auth/confirm?next=/dashboard` (el origin se toma del header `origin`
de la petición, con fallback al `host`); con éxito SHALL mostrar el mensaje
`Revisá tu email para confirmar la cuenta.`

#### Scenario: Registro exitoso

- **WHEN** `signUp` recibe un email y una contraseña válidos
- **THEN** Supabase inicia el registro y el formulario muestra el mensaje de confirmación del email

#### Scenario: Error de registro

- **WHEN** Supabase rechaza el registro
- **THEN** `signUp` retorna el mensaje de error de Supabase

### Requirement: Cierre de sesión

El sistema SHALL cerrar la sesión mediante la Server Action `signOut` y
redirigir a `/login`. El dashboard y el menú de usuario ofrecen esta acción.

#### Scenario: Logout desde el dashboard

- **WHEN** el usuario envía el botón "Cerrar sesión" del dashboard
- **THEN** Supabase cierra la sesión y el usuario es redirigido a `/login`

### Requirement: Callback PKCE

La ruta `GET /auth/callback` SHALL intercambiar el parámetro `code` de la query
por una sesión (`exchangeCodeForSession`) y redirigir al destino interno
indicado en `next` (ver "Redirecciones internas seguras"); sin `code` o con un
intercambio fallido SHALL redirigir a `/login?error=<mensaje>`.

#### Scenario: Código válido

- **WHEN** se llama a `/auth/callback` con `code` y `next=/movimientos`
- **THEN** se crea la sesión y el usuario es redirigido a `/movimientos`

#### Scenario: Falta el código

- **WHEN** se llama a `/auth/callback` sin `code`
- **THEN** redirige a `/login?error=` con el mensaje `Falta el parámetro de autenticación.`

#### Scenario: Intercambio fallido

- **WHEN** `exchangeCodeForSession` falla
- **THEN** redirige a `/login?error=` con el mensaje de Supabase

### Requirement: Confirmación de email por OTP

La ruta `GET /auth/confirm` SHALL verificar los parámetros `token_hash` y
`type` de la query mediante `verifyOtp` y redirigir al destino interno indicado
en `next`; con parámetros faltantes o verificación fallida SHALL redirigir a
`/login?error=<mensaje>`.

#### Scenario: Token válido

- **WHEN** se llama a `/auth/confirm` con `token_hash`, `type` y `next=/dashboard`
- **THEN** el email es verificado, se crea la sesión y el usuario es redirigido a `/dashboard`

#### Scenario: Faltan parámetros

- **WHEN** se llama a `/auth/confirm` sin `token_hash` o sin `type`
- **THEN** redirige a `/login?error=` con el mensaje `Faltan los parámetros de confirmación.`

### Requirement: Redirecciones internas seguras

El sistema SHALL rechazar open redirects: `safeRedirectPath` SHALL retornar
`/dashboard` para valores vacíos, rutas que no comienzan con `/`, destinos
protocol-relative (`//host`) y URLs que contienen `://`; en cualquier otro caso
SHALL retornar la ruta tal cual.

#### Scenario: Ruta interna válida

- **WHEN** `safeRedirectPath` recibe `/movimientos`
- **THEN** retorna `/movimientos`

#### Scenario: Destino peligroso

- **WHEN** `safeRedirectPath` recibe `//evil.com`, `https://evil.com`, `movimientos` o vacío
- **THEN** retorna `/dashboard`

### Requirement: Punto de entrada público

La ruta `/` SHALL ser accesible sin sesión y SHALL mostrar el landing del
producto con navegación a `/login` y `/signup`; las páginas públicas (`/`,
`/login`, `/signup`) SHALL renderizarse sin el shell autenticado.

#### Scenario: Landing sin sesión

- **WHEN** un usuario no autenticado visita `/`
- **THEN** se muestra el landing con los botones "Iniciar sesión" y "Registrarse"

#### Scenario: Páginas públicas sin shell

- **WHEN** se renderizan `/login` o `/signup`
- **THEN** se muestra el formulario sin barra superior ni navegación lateral
