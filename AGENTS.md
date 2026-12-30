# AGENTS.md

Frontend de VeciniApp (comunidades de vecinos). Angular 22 con componentes standalone, signals y
Tailwind CSS 4. Sin zone.js: la pantalla solo se actualiza cuando cambia un signal.
La API es un proyecto Express en otro repositorio (`backend-veciniapp`), con su propio `AGENTS.md`.

## Comandos

- Desarrollo: `npm start`
- Antes de dar un cambio por terminado: `npm run build` y `npm test -- --watch=false --browsers=ChromeHeadless`

Los tests simulan la API: no necesitan el backend. `src/app/testing/helpers.ts` tiene lo común (sesión, URL y montaje).

## Estructura

- `src/app/app.routes.ts`: rutas; cada pantalla se carga por separado
- `src/app/app.config.ts`: router, HTTP e interceptor
- `src/app/layout/`: cabecera, menú según el rol y título de pantalla
- `src/app/features/`: pantallas, agrupadas en `auth`, `vecino`, `admin`, `perfil` y `error`
- `src/app/shared/ui/`: piezas comunes (iconos, diálogos, avisos, estados de carga, fotos)
- `src/app/core/session.ts`: usuario con sesión iniciada; entrar y salir
- `src/styles.css`: colores, tipografía y clases comunes (`button`, `field`, `list`, `tab`)
- `src/app/core/services/`: un servicio por recurso; es la única capa que llama a la API
- `src/app/core/interceptors/auth.interceptor.ts`: envía el token y gestiona la sesión caducada
- `src/app/core/guards/`: sesión (`sessionGuard`) y rol (`roleGuard`)
- `src/app/core/services/api-contract.spec.ts`: rutas y métodos acordados con el backend
- `src/enviroments/enviroments.ts`: URL de la API (`TEST_URL_API`)

La carpeta se llama `enviroments`, sin la segunda «n»: respetar el nombre en los imports.

## Reglas

- **Componentes:** standalone y `OnPush`, con `inject()`, `@if`/`@for` y signals. No crear NgModules.
- **Rutas:** en `app.routes.ts`, con `loadComponent`. Las de administración llevan `...admin` (guard y rol).
  Los guards solo leen `localStorage`; la protección real es `requireAdmin` en el backend.
- **Peticiones:** desde un servicio, con `${TEST_URL_API}/...`. No añadir la cabecera `Authorization` a mano:
  el interceptor solo la pone en las URL que empiezan por `TEST_URL_API`.
- **Imágenes:** la API exige token también para verlas. Usar `<app-photo>`, no la URL en `src`.
- **401:** el interceptor cierra la sesión, salvo en `/login` y `/change-password/`, donde significa
  contraseña incorrecta.
- **URL de la API:** no hay `fileReplacements`, así que desarrollo y producción comparten archivo.
  No subir `localhost`.
- **Datos:** listas con `rxResource`, mostradas con `<app-load-state>` (carga, error y vacío). Leerlas con `rows()`:
  `value()` lanza una excepción si la carga falló.
- **Diálogos:** formularios con `Forms.open()`, borrados con `Confirm.run()` y avisos con `Toast`.
- **Interfaz:** el vecino usa sobre todo el móvil y el administrador, el escritorio; comprobar los dos tamaños.
  Zonas táctiles de 44 px como mínimo. Iconos en `shared/ui/icon.ts`.
- Textos y comentarios en español.

## Contrato con el backend

No cambiar sin actualizar también `backend-veciniapp`:

- `/login` devuelve `token` y `datos` (`id`, `name`, `email`, `rol`, `residencia`)
- `datos.id` es un id firmado, no el numérico: usarlo tal cual en las URL
- `rol`: `user`, `admin`
- `incidencia.estado`: `Pendiente`, `En proceso`, `Completada`
- Fechas `YYYY-MM-DD` y horas `HH:00:00` en las reservas
- Residencias y espacios están bajo `/reservas`
