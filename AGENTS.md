# AGENTS.md

Frontend de VeciniApp (comunidades de vecinos). Angular 22 con componentes standalone, Bootstrap 5 y ng-bootstrap.
Está en curso un rediseño que retira Bootstrap: ver `odd/tasks/rediseno-frontend.md`.
La API es un proyecto Express en otro repositorio (`backend-veciniapp`), con su propio `AGENTS.md`.

## Comandos

- Desarrollo: `npm start`
- Antes de dar un cambio por terminado: `npm run build` y `npm test -- --watch=false --browsers=ChromeHeadless`

Los tests simulan la API: no necesitan el backend. `src/app/testing/helpers.ts` tiene lo común (sesión, URL y montaje).

## Estructura

- `src/app/app.routes.ts`: rutas; cada pantalla se carga por separado
- `src/app/app.config.ts`: router, HTTP e interceptor
- `src/app/auth/`: login
- `src/app/components/<pantalla>/`: la pantalla y sus modales
- `src/app/core/services/`: un servicio por recurso; es la única capa que llama a la API
- `src/app/core/interceptors/auth.interceptor.ts`: envía el token y gestiona la sesión caducada
- `src/app/core/guards/role.guard.ts`: acceso por rol
- `src/app/core/services/api-contract.spec.ts`: rutas y métodos acordados con el backend
- `src/enviroments/enviroments.ts`: URL de la API (`TEST_URL_API`)

La carpeta se llama `enviroments`, sin la segunda «n»: respetar el nombre en los imports.

## Reglas

- **Componentes:** standalone, con `inject()`, `@if`/`@for` y signals en el código nuevo. No crear NgModules.
- **Rutas:** en `app.routes.ts`, con `loadComponent`. Las de administración llevan `...admin` (guard y rol).
  El guard solo lee `localStorage`; la protección real es `requireAdmin` en el backend.
- **Peticiones:** desde un servicio, con `${TEST_URL_API}/...`. No añadir la cabecera `Authorization` a mano:
  el interceptor solo la pone en las URL que empiezan por `TEST_URL_API`.
- **Imágenes:** la API exige token también para verlas. Pedirlas con `responseType: 'blob'`, no con la URL en `src`.
- **401:** el interceptor cierra la sesión, salvo en `/login` y `/change-password/`, donde significa
  contraseña incorrecta.
- **URL de la API:** no hay `fileReplacements`, así que desarrollo y producción comparten archivo.
  No subir `localhost`.
- **Interfaz:** modales con `NgbModal`, avisos con `sweetalert2`, iconos de `bootstrap-icons`.
- Textos y comentarios en español.

## Contrato con el backend

No cambiar sin actualizar también `backend-veciniapp`:

- `/login` devuelve `token` y `datos` (`id`, `name`, `email`, `rol`, `residencia`)
- `datos.id` es un id firmado, no el numérico: usarlo tal cual en las URL
- `rol`: `user`, `admin`
- `incidencia.estado`: `Pendiente`, `En proceso`, `Completada`
- Fechas `YYYY-MM-DD` y horas `HH:00:00` en las reservas
- Residencias y espacios están bajo `/reservas`
