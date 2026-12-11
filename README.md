# Administrador de tareas - Frontend

Interfaz web de la aplicación de tareas, construida con Vue 3, TypeScript y Vite. El backend Laravel se ejecuta desde el repositorio hermano `administrador-tareas-backend`.

## Requisitos

- Node.js 22.18 o superior (o 24.12 o superior).
- npm.
- El backend iniciado en `http://127.0.0.1:8000` para iniciar sesión, registrar cuentas y usar tareas.

## Instalación y desarrollo en Windows

Desde la carpeta que contiene ambos repositorios, abre una terminal:

```powershell
Set-Location .\administrador-tareas-frontend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm ci
npm run dev
```

Abre `http://127.0.0.1:5174`. El puerto es fijo y el servidor de desarrollo solo escucha en `127.0.0.1`.

`VITE_API_URL` en `.env` debe apuntar a la URL base de la API, incluyendo `/api`, por ejemplo:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

`VITE_API_URL` es una variable pública incluida en el bundle del navegador: no guardes contraseñas, tokens ni secretos en variables `VITE_*`. Reinicia Vite tras cambiar `.env`.

## Comandos

```powershell
npm run type-check
npm run build
npm run preview
```

`npm run build` revisa los tipos con `vue-tsc` y compila los archivos de producción con Vite.

## Integración con la API

El cliente HTTP usa Axios y añade el token Bearer guardado tras iniciar sesión. Las rutas de autenticación y tareas están definidas en el backend. La pantalla de tareas carga el tablero desde la API y envía los filtros y opciones de ordenamiento como parámetros de consulta; no mantiene una segunda lógica de filtrado sobre una lista descargada.

El backend debe permitir el origen local `http://127.0.0.1:5174` mediante su configuración CORS. Consulta el [README del backend](../administrador-tareas-backend/README.md) para levantar la API y preparar SQLite.

## Pruebas y mejoras futuras

- Añadir paginación para cuentas con muchas tareas.
- Definir entornos automatizados de integración continua y despliegue.
- De darle un enfoque operativo a esta aplicación de tareas se le puede agregar un apartado de gestores o administradores que asignen tareas a distintos usuarios y ellos puedan ver como se va enfocando.
- Agregar validacion de correo electrónico.
- Permitir editar perfil.
- Manejar un catalogo de estatus de actividades para manejar distintas actividades
- En un ambito corporativo se pueden clasficiar las tareas por enfoques o proyectos e irlas filtrando tambien mediante ese enfoque.
