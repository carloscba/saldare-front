# 02-route-protection Specification

## Purpose

Toda ruta no pública requiere una sesión activa. El proxy renueva la sesión de
Supabase en cada petición y redirige a `/login` a los usuarios no autenticados;
el layout del route group `(shell)` verifica la sesión en el servidor para
garantizar que el shell autenticado nunca se renderice sin usuario.

## Requirements

### Requirement: Refresco de sesión en cada petición

El proxy (`src/proxy.ts`) SHALL invocar `updateSession` en cada petición excepto
los estáticos excluidos por su matcher (ver escenario "Estáticos excluidos").
`updateSession` SHALL crear el cliente de servidor con las cookies de la
petición, leer las credenciales con `getClaims()` y reflejar en la respuesta las
cookies renovadas; sin código entre ambos pasos que pueda desconectar usuarios
al azar.

#### Scenario: Cookies renovadas

- **WHEN** Supabase renueva la sesión durante una petición
- **THEN** las cookies nuevas quedan tanto en la petición (para el render) como en la respuesta

#### Scenario: Estáticos excluidos

- **WHEN** la petición es a `_next/static`, `_next/image`, `favicon.ico` o una imagen (`.svg`, `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`)
- **THEN** el proxy no se ejecuta (el matcher la excluye)

### Requirement: Redirección sin sesión en rutas no públicas

Si la petición no tiene credenciales válidas y la ruta no es pública, el sistema
SHALL redirigir a `/login`. Son rutas públicas `/`, `/login`, `/signup` y todo
lo que comienza con `/auth/`.

#### Scenario: Anónimo en ruta protegida

- **WHEN** un usuario no autenticado solicita `/dashboard`
- **THEN** es redirigido a `/login`

#### Scenario: Anónimo en ruta pública

- **WHEN** un usuario no autenticado solicita `/`, `/login`, `/signup` o `/auth/confirm`
- **THEN** la petición continúa sin redirección

#### Scenario: Con sesión válida

- **WHEN** un usuario con credenciales válidas solicita `/dashboard`
- **THEN** la petición continúa

### Requirement: Guard de servidor del shell autenticado

El layout del route group `(shell)` SHALL verificar el usuario con `getUser()`
antes de renderizar: sin usuario SHALL redirigir a `/login`; con usuario SHALL
renderizar el `AppShell` pasando el email del usuario.

#### Scenario: Sin usuario en el shell

- **WHEN** una petición a una ruta de `(shell)` llega al layout sin usuario
- **THEN** es redirigida a `/login`

#### Scenario: Usuario en el shell

- **WHEN** el layout encuentra un usuario autenticado
- **THEN** renderiza el shell con el email del usuario en el menú de usuario
