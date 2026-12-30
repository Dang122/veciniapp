# Rediseño del frontend de VeciniApp
Objetivo: sustituir Bootstrap por un diseño propio, moderno y usable en el móvil, sin cambiar la API ni perder funciones.
Una rama y un PR por fase (feature actual: test/red-de-seguridad). Tests: `npm test -- --watch=false --browsers=ChromeHeadless`.

## Specs
- S1 "Red de seguridad: arreglar los tests y cubrir login, permisos por rol, reservas e incidencias."
- S2 "Actualizar Angular versión a versión, con build y tests en cada salto; quitar dependencias sin uso (`primeng`, `boxicons`, `cdk`, `ng-bootstrap` antiguo)."
- S9 "otra cosa que tambien quiero cambiar es la estrutura de componentes en su momentos lo hice por modulos pero lo quiero cambiar todo a angular moderno": componentes standalone sin NgModules, rutas con carga diferida por pantalla, `inject()`, control de flujo `@if`/`@for`, interceptor funcional y signals.
- S3 "Dirección visual: maquetas de login, inicio del vecino e incidencias de administración. Las apruebas antes de seguir."
- S4 "Base común: colores, tipografía, botones, campos, tablas, diálogos, avisos, y estados de carga, vacío y error. Una sola navegación según el rol." Con Tailwind + Angular CDK.
- S5 "Vecino: login, inicio con anuncios, incidencias, reservas y perfil." Pensado primero para móvil. Se mantienen el logo y el azul.
- S6 "Administración: incidencias, reservas y espacios, usuarios, anuncios, residencias e inicio." Pensado primero para escritorio.
- S7 "Cierre: quitar Bootstrap, jQuery y SweetAlert2; revisar accesibilidad y móvil; actualizar README y AGENTS.md."
- S8 Se mantienen las rutas, los roles y el contrato con `backend-veciniapp`. Bootstrap convive hasta el final para que la app funcione siempre. Build y tests en verde en cada fase.

## Tasks
- T1 S1 tests (inline) - hecho: RED 17/18 fallaban; GREEN 77/77 y build correcto
- T2 S2 Angular y dependencias (inline) - hecho: c7b7d35 a ed03844, 77/77 y build en cada salto (18, 19, 20, 21 y 22)
- T8 S9 Angular moderno (inline) - hecho: rama refactor/standalone, 77/77, build y las 10 pantallas revisadas en Chrome contra el backend local. Los signals se introducen al reescribir cada pantalla (T5 y T6)
- T3 S3 maquetas - hecho y aprobado: https://claude.ai/artifact/DJA6hg2Adn14f7gdf4rT67
- T4 S4 base común y T5 S5 vecino (inline) - hecho: 316d0de, rama feat/rediseno-vecino, 90/90 y build; revisado en Chrome a 390 y 1280 px
- T6 S6 administración (inline) - hecho: rama feat/rediseno-admin, 95/95 y build; revisado en Chrome a 390 y 1440 px
- T7 S7 cierre (inline) - hecho: rama chore/retirar-bootstrap, 95/95 y build; axe sin fallos en todas las pantallas a 390 y 1280 px

## Log
- L1 (2026-12-25): "si, seguramente tambien tenemos que planificar un rediseño total de la frontend sobretodo por el bootstrap queda muy anticuado, y en el momento que hice el proyecto lo hice muy rapido todo por que tenia tiempo"
- L2 (2026-12-25): plan entregado; respuesta: "Start the plan".
- Pregunta abierta del plan: ¿alguna app de referencia?
- `src/enviroments/enviroments.ts` apunta a `localhost` en la copia local por un cambio del usuario: no incluirlo en los commits.
- Errores ya existentes, a corregir al migrar cada pantalla: al borrar una incidencia (admin) los contadores se calculan antes de quitarla; `getResidenciaName`, `getUsuarioName` y `getEspacioName` fallan si la lista principal llega antes que la auxiliar.
- L3 (2026-12-25): "otra cosa que tambien quiero cambiar es la estrutura de componentes en su momentos lo hice por modulos pero lo quiero cambiar todo a angular moderno"
- L4 (2026-12-25), comentarios al plan: "¿Los vecinos entran sobre todo desde el móvil?" -> "Si"; "¿Mantenemos el logo y el azul, o también cambia la marca?" -> "si", interpretado como mantenerlos.
- L5 (2026-12-25), sobre las maquetas: "me gusta la maqueta".
- Identidad: Barlow; tinta #1b2e35; azul #0d6efd (logo y cabecera) y #0a5bd3 (botones y enlaces); #bfd8ff y #eef4ff; barra oscura de 10px como remate.
- Corregidos: contadores al borrar una incidencia; pantallas rotas si los nombres llegaban tarde; el administrador no podía crear incidencias (no se enviaba la residencia); se admitían contraseñas de menos de 6 caracteres, con las que el login no deja entrar.
- Los guardados se probaron en Chrome con las escrituras simuladas, no contra la base de datos.
- 2026-12-30: PR #2 a #7 abiertos, uno por fase. Revisión nativa del PR #5 aprobada, con cuatro avisos menores.
- 2026-12-30, "Si" a corregir esos avisos en el PR #7: hora ocupada que seguía elegida, nombre antiguo tras editar el perfil, cambio de cuenta en otra pestaña y orden de las incidencias en el inicio. RED 7 fallos; GREEN 100/100 y build; cambio de cuenta comprobado en Chrome con dos pestañas.
