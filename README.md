# Saldare Frontend

Frontend Angular del proyecto Saldare. Muestra una pantalla de bienvenida inicial.

## Requisitos

- Node.js 22.x LTS
- npm 10.x
- Angular CLI 19+ (`npm i -g @angular/cli` o usar `npx`)

## Desarrollo

```bash
# Instalar dependencias
npm ci

# Iniciar servidor de desarrollo (hot-reload en :4200)
npm run start

# Ejecutar tests
npm test

# Compilar para producción
npm run build
```

## Estructura

```
src/
├── app/
│   ├── app.ts          # Componente raíz: tarjeta de saludo
│   └── app.config.ts   # Configuración de la aplicación
├── main.ts             # Punto de entrada
├── index.html          # HTML raíz
└── styles.css          # Estilos globales
```

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | Angular 21 (standalone components) |
| Lenguaje | TypeScript 5.9 |
| Testing | Vitest |
| Build | @angular/build |
