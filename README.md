# Administrador de tareas - Frontend

Interfaz web para el administrador de tareas, construida con Vue 3, TypeScript y Vite. Consume la API del repositorio hermano `administrador-tareas-backend`.

## Requisitos

- Windows 10/11 y PowerShell para seguir estos comandos.
- Git para Windows.
- Node.js `^22.18.0 || >=24.12.0` y npm.
- El backend configurado y disponible para iniciar sesión, registrar cuentas y gestionar tareas.

Instala Git desde [git-scm.com/download/win](https://git-scm.com/download/win) o con `winget install --id Git.Git --exact`. Instala una versión compatible de Node.js desde [nodejs.org](https://nodejs.org/en/download) o con `winget install --id OpenJS.NodeJS.LTS --exact`. Cierra y vuelve a abrir PowerShell después de instalar, y verifica:

```powershell
git --version
node --version
npm --version
```

Consulta el [repositorio backend](https://github.com/YaelOS05/administrador-tareas-backend) para los pasos de instalación de PHP, Composer y las herramientas comunes a ambos proyectos.

## Descargar los repositorios

En PowerShell, crea una carpeta de trabajo y clona el backend y frontend dentro de ella. Si ya tienes ambos repositorios, puedes omitir este paso:

```powershell
New-Item -ItemType Directory -Force "$HOME\source\administrador-tareas" | Out-Null
Set-Location "$HOME\source\administrador-tareas"
git clone https://github.com/YaelOS05/administrador-tareas-backend.git
git clone https://github.com/YaelOS05/administrador-tareas-frontend.git
```

## Preparación e inicio local

Coloca los repositorios backend y frontend dentro de la misma carpeta contenedora. Primero prepara e inicia el backend según su README. Después, abre una segunda terminal desde la carpeta contenedora y ejecuta:

```powershell
Set-Location .\administrador-tareas-frontend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm ci
npm run dev
```

Vite muestra la dirección local en la terminal. Con la configuración actual, la URL es `http://127.0.0.1:5174`; el servidor escucha únicamente en `127.0.0.1` y el puerto es estricto.

El `.env.example` configura la URL base de la API:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

Si el backend usa otra URL, cambia `VITE_API_URL` en `.env` y reinicia Vite. Esta variable es pública: sus valores se incluyen en el bundle que recibe el navegador. No guardes contraseñas, tokens ni claves en variables `VITE_*`.

## Verificación y pruebas

Ejecuta estos comandos desde el frontend:

```powershell
npm run type-check
npm run build
```

`npm run type-check` ejecuta `vue-tsc`; `npm run build` también comprueba tipos y genera los archivos de producción en `dist/`. No hay un runner de pruebas unitarias o end-to-end configurado actualmente.

### Probar conexión con la API

Con el servidor backend activo, abre `http://127.0.0.1:5174/probar-api`. La pantalla **Prueba de API** consulta el endpoint público `GET /api/test`, muestra si hay conexión, la respuesta del servidor, el tiempo de respuesta y la hora de la última comprobación. El botón **Probar de nuevo** vuelve a hacer la consulta.

Si la prueba falla, confirma que:

1. El backend está disponible en `http://127.0.0.1:8000`.
2. `VITE_API_URL` apunta a la dirección base y termina en `/api`.
3. La configuración CORS del backend permite el origen del frontend.

Después de confirmar la conexión, registra o inicia sesión para revisar el tablero. Las solicitudes de búsqueda, filtros y ordenamiento se envían a la API; el cliente no vuelve a filtrar una lista completa en memoria.

## Preparar el despliegue

El proyecto no está ligado a un proveedor de hosting. Esta guía describe el artefacto de frontend; el proveedor debe soportar alojamiento estático y fallback de rutas para una SPA.

1. Define `VITE_API_URL` con la URL HTTPS pública de la API y el prefijo `/api`, por ejemplo `https://api.ejemplo.com/api`.
2. En la terminal del frontend, instala dependencias y compila:

   ```sh
   npm ci
   npm run build
   ```

3. Publica el contenido de `dist/` en el hosting estático.
4. Configura el hosting para que las rutas de la aplicación, como `/probar-api` y `/login`, resuelvan a `index.html`; de lo contrario, una recarga directa puede devolver 404.
5. En el backend, agrega el origen HTTPS exacto del frontend a `allowed_origins` en `config/cors.php` y despliega ese cambio. La configuración actual permite únicamente orígenes locales de desarrollo.
6. Usa HTTPS en frontend y API. No incluyas secretos en la configuración de Vite.

Para revisar localmente el bundle generado, ejecuta `npm run preview` después de `npm run build` y abre la URL que indique Vite. La URL de la API se fija al compilar: si se cambia, hay que generar y publicar un nuevo build.

## Integración y arquitectura

Vue Router gestiona las vistas de inicio de sesión, registro, tablero, cuenta y prueba del API. Axios centraliza las solicitudes HTTP y adjunta el token Bearer para las rutas que requieren autenticación. La página de diagnóstico usa una ruta pública, así que se puede abrir sin iniciar sesión.

Los componentes del tablero solicitan los datos al backend y transmiten filtros y ordenamiento como parámetros de consulta. Esto mantiene las reglas de búsqueda y orden en el servidor y evita que cliente y API calculen resultados diferentes.

## Mejoras futuras

- Añadir pruebas automatizadas unitarias y end-to-end.
- Incorporar paginación para cuentas con muchas tareas.
- Validar correo electrónico y permitir editar el perfil.
- Añadir clasificación por proyectos, enfoques o gestores.
- Configurar integración continua y despliegue automatizado para un proveedor concreto.
