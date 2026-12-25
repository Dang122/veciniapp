# VeciniApp

Aplicación web para comunidades de vecinos: anuncios, incidencias y reservas de espacios comunes.
Angular 22 con Tailwind CSS 4. La API está en otro repositorio, `backend-veciniapp`.

## Puesta en marcha

Requiere Node 22.22.3, 24.15 o 26 en adelante.

```bash
npm ci
npm start        # http://localhost:4200
```

Por defecto la aplicación llama a la API desplegada en Render. Para usar la API local:

1. Arrancar `backend-veciniapp` siguiendo su README (`http://localhost:3000`).
2. En `src/enviroments/enviroments.ts`, cambiar `TEST_URL_API` a `http://localhost:3000`, sin barra final.
   No incluir este cambio en los commits: el build de producción usa el mismo archivo.
3. Entrar con uno de los usuarios de prueba que indica el README del backend.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm start` | Servidor de desarrollo con recarga automática |
| `npm run build` | Build de producción en `dist/veciapp` |
| `npm run watch` | Build de desarrollo que se repite con cada cambio |
| `npm test -- --watch=false --browsers=ChromeHeadless` | Tests con Karma y Jasmine (necesita Chrome) |

## Pantallas

Todas cuelgan de `/components`, salvo el login (`/auth`).

| Rol | Ruta | Contenido |
| --- | --- | --- |
| `admin` | `dashboard` | Inicio de administración |
| `admin` | `users` | Usuarios |
| `admin` | `residencias` | Residencias |
| `admin` | `anuncios` | Anuncios |
| `admin` | `incidencias` | Incidencias y su estado |
| `admin` | `reservas-admin` | Espacios comunes y reservas |
| `user` | `dashboard-user` | Inicio del vecino |
| `user` | `incidencia` | Incidencias propias |
| `user` | `reserva` | Reservar un espacio y ver sus reservas |
| ambos | `perfil` | Datos personales, foto y contraseña |

## Sesión

El login guarda en `localStorage` el token (`token`) y los datos del usuario (`auth_user`).
Un interceptor añade el token a cada petición a la API y vuelve al login cuando la sesión caduca (3 horas).

Para trabajar en el código, ver [AGENTS.md](AGENTS.md).
