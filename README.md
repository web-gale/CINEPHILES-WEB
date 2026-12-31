# CINEPHILES — Tu butaca está lista.

Web de la comunidad de WhatsApp fundada por Alvaro G. Presenta las salas, las normas y los especiales. Incluye una demo local de CINEBOT y un recuerdo descargable. La portada, las recomendaciones y las entradas funcionan como sitio estático. El catálogo de TMDB, las votaciones y el muro moderado usan funciones de Vercel.

[Explorar, Club y guía de moderación](docs/CLUB.md)

[Informe de la versión 2.0](docs/INFORME-V2.md)

![Portada de CINEPHILES](docs/inicio-1366.jpg)

## Ejecutar el proyecto

1. Instala Node.js 24 LTS y npm. Abre una terminal en la carpeta que contiene `package.json`.
2. Ejecuta `npm ci` para instalar las versiones registradas en `package-lock.json`.
3. Ejecuta `npm run dev` y abre la dirección local que muestra Vite. El puerto predeterminado es 5173.
4. Para comprobar el resultado optimizado, ejecuta `npm run build` y luego `npm run preview`. La compilación valida TypeScript y genera `dist/`. Detén cada servidor con Ctrl+C.

La intro vuelve a reproducirse en cada carga de la portada sin fragmento. Se omite con movimiento reducido o calidad ligera. Los enlaces directos a secciones entran en la sección elegida. El sonido comienza apagado. El navegador recuerda la preferencia, la edición elegida y el desbloqueo en almacenamiento local. Pulsa cinco veces el emblema de la cabra para ver la sorpresa.

## Activar WhatsApp y las redes

Edita **src/config/community.ts** y guarda. Usa enlaces HTTPS completos, autorizados para su publicación. Un campo vacío deja el acceso en «Próximamente» u oculta la red social. Todo el contenido del archivo puede hacerse público al compilar, incluso los datos que no se ven en la interfaz. Nunca introduzcas tokens, contraseñas o invitaciones reservadas.

| Campo                                | Uso                                                                                                                                                               |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| communityUrl                         | Invitación a la comunidad. Activa portada, sala 1, cierre y QR de nuevas entradas. También es el enlace compartido. Si falta, se comparte la dirección de la web. |
| mainGroupUrl                         | Invitación al grupo principal.                                                                                                                                    |
| cinebotGroupUrl                      | Invitación al grupo del asistente.                                                                                                                                |
| vipByRequest                         | En esta copia local, `false` habilita el enlace directo. Usa `true` para recibir solicitudes.                                                                     |
| vipRequestContact                    | Número público para solicitudes VIP con código internacional, solo dígitos, sin + ni espacios. Mantén vipGroupUrl vacío en este modo.                             |
| vipGroupUrl                          | Solo con autorización expresa para publicar la invitación. Cambia vipByRequest a `false` para habilitar el acceso directo.                                        |
| contributorContact                   | Número público internacional de aportadores en el mismo formato. El sitio prepara el mensaje y el visitante decide si lo envía en WhatsApp.                       |
| instagramUrl, tiktokUrl, socialLinks | Perfiles oficiales. Cada elemento adicional de socialLinks requiere name y url.                                                                                   |

Vuelve a compilar después de cada cambio. Comprueba los destinos desde un celular antes de difundirlos. Si cambia una invitación, las entradas descargadas anteriormente conservan el código antiguo.

## Editar contenido

- **Equipo.** Cambia `founderName` y agrega objetos con las claves `name` y `role` a `team` en la configuración. Usa los roles Administrador, Aportador o Colaborador según corresponda. CINEBOT se muestra por separado.
- **Estadísticas.** Sustituye cada `null` de `statistics` por un número verificado. El cero se muestra. Los integrantes corresponden al último recuento informado. Al cargar la web, los días se calculan desde `foundedOn` (AAAA-MM-DD), según la fecha local del visitante.
- **Textos.** Edita las descripciones, reglas y preguntas en `src/data/content.ts`. Los textos de portada están en `src/components/Theater.tsx`, los créditos en `src/main.tsx` y los metadatos en `index.html`.
- **Encuesta.** En `src/data/specials/leyendas.json` cambia el objeto `votes` con los nombres de las sagas y sus cantidades enteras de votos. Se calculan total, participantes, barras, podio y clasificación. La demo toma la primera encuesta ordenada.
- **Nuevo especial.** Copia `src/data/specials/navidad.json` con otro nombre en esa carpeta. Asigna un título único a `title`, una ruta a `image` y un número de orden a `order`. Añade `votes` únicamente para una encuesta cerrada con resultados reales. Vite descubre los JSON al compilar.
- **Imágenes.** Coloca material autorizado y optimizado en `public/images/`. Conserva el nombre anterior o cambia la referencia en los datos. Las rutas públicas comienzan por /images/. Para la sala usa dos composiciones, horizontal en `sala.webp` y vertical en `vertical.webp`. Las imágenes originales de esta versión fueron generadas para el proyecto.
- **Logotipos.** Cambia `communityLogo` por la ruta pública del archivo. La claqueta predeterminada también se usa como favicon en `index.html`. El emblema de la cabra en `public/cabra.svg` se usa en la portada, el pie y las entradas sin QR.
- **Estilo.** La paleta, la tipografía y los cortes de pantalla están en `src/style.css`. Cinzel, Playfair Display y Manrope se sirven localmente con sus licencias en `public/licenses/`.

## Funcionamiento y privacidad

React y TypeScript componen una página estática. GSAP con ScrollTrigger y CSS coordinan las animaciones. El rollo de película usa Three.js bajo demanda, solo en pantallas de al menos 760 px con WebGL 2 disponible y movimiento permitido. Hay una alternativa estática. El navegador genera los efectos de sonido.

La demo de CINEBOT simula respuestas para .menu, .pelicula, .serie, .trivia y .ranking. El historial existe en memoria y se pierde al recargar. Para integrar un servicio real, implementa `BotClient` en un adaptador y pásalo a `Bot`. Mantén credenciales y autorización en un servidor. Un panel futuro puede suministrar los datos con la misma estructura que la configuración y los JSON, previa validación.

En «Mi entrada» escribe un nombre, elige género y color, y genera la butaca. Canvas dibuja un PNG de 2100 × 900. El QR aparece solo si hay invitación. Se admite compartir el archivo en navegadores compatibles con Web Share en contexto seguro. En los demás, descarga el PNG. El nombre solo se guarda al añadir el boleto a la colección local o al descargar o compartir el PNG. Desde la colección puedes volver a generar una copia o eliminarla. Los diseños y la invitación se toman de la versión actual al reimprimir. Elige una butaca simbólica en el mapa o deja la asignación automática. Gira la entrada para descargar o compartir la otra cara.

## Pruebas y capturas

1. Con las dependencias instaladas, ejecuta `npx playwright install chromium` una vez o define `CHROMIUM_PATH` con la ruta a un Chromium existente.
2. Ejecuta `npm run build` seguido de `npm test` y `node --test tests/api.mjs`. Deja libres los puertos 4173 y 5182. Playwright inicia los servidores de prueba. Se comprueban navegación, desbordes de 320 a 2560 px, sonido, trivia, preguntas, entrada, descarga, simulación de Web Share y accesibilidad automática con axe. Se decodifica el QR de la invitación configurada. Una segunda prueba inyecta la dirección del servidor de prueba, decodifica el PNG y verifica el destino sin contactar WhatsApp.
3. Para regenerar las imágenes de documentación y la portada social, inicia Vite en el puerto 5173 y ejecuta `node scripts/captures.mjs` en otra terminal. Esto reemplaza las capturas de `docs/` y `public/portada.jpg`. Vuelve a compilar. Si personalizas la imagen social manualmente, conserva tu original.
4. Antes de publicar, comprueba en un dispositivo real la lectura del QR, los permisos de compartir y el rendimiento. Las pruebas en Chromium con tamaños simulados no certifican el rendimiento de un modelo de teléfono.

| Vista      | Escritorio                       | Móvil                          |
| ---------- | -------------------------------- | ------------------------------ |
| Inicio     | [1366](docs/inicio-1366.jpg)     | [390](docs/inicio-390.jpg)     |
| Salas      | [1366](docs/salas-1366.jpg)      | [390](docs/salas-390.jpg)      |
| CINEBOT    | [1366](docs/cinebot-1366.jpg)    | [390](docs/cinebot-390.jpg)    |
| Especiales | [1366](docs/especiales-1366.jpg) | [390](docs/especiales-390.jpg) |
| Entrada    | [1366](docs/entrada-1366.jpg)    | [390](docs/entrada-390.jpg)    |

## Publicación estática

1. GitHub Pages sirve los archivos de la rama `gh-pages` en https://web-gale.github.io/CINEPHILES-WEB/. La rama contiene solo la compilación.
2. En las variables de compilación define `SITE_URL` con la URL HTTPS completa y barra final. Para esta web usa `SITE_URL=https://web-gale.github.io/CINEPHILES-WEB/`. También puedes usar un archivo local `.env.production.local` con esa variable. No guardes secretos.
3. Ejecuta `npm ci` y `npm run build`. Con la URL configurada, Vite ajusta las rutas y añade la URL canónica, el enlace absoluto de la imagen Open Graph, `sitemap.xml` y la referencia al mapa en `robots.txt`. Sin dominio se omiten el mapa y las etiquetas que requieren dirección definitiva.
4. Revisa `dist/` con `npm run preview`. Para actualizar GitHub Pages con autorización, conserva el historial de `gh-pages`, reemplaza el contenido con los archivos de `dist/` e incluye un archivo vacío `.nojekyll` en la raíz.
5. Comprueba el sitio, la imagen de 1200 × 630, el mapa, los enlaces y la vista previa de WhatsApp en la URL pública. Una compilación local no publica la página.

## Desplegar en Vercel

La carpeta del proyecto contiene `vercel.json` con el preset de Vite. Vercel ejecuta `npm ci` y `npm run build` y publica `dist/`. Usa la raíz del proyecto y Node.js 24. La rama de GitHub Pages contiene una compilación específica para una subcarpeta y no debe usarse como origen de Vercel.

1. En el proyecto cinephiles-web del equipo alvaro-galeano, verifica en Settings → Git que el repositorio es web-gale/CINEPHILES-WEB. En Settings → Environments → Production verifica que la rama de producción sea main.
2. Sube cada actualización a una rama de trabajo. Vercel genera una Preview desde GitHub. Revisa el enlace del despliegue asociado al último commit antes de fusionar.
3. Solo tras la aprobación de la Preview se fusiona en main. Vercel publica el nuevo build automáticamente si la integración y la asignación del dominio están habilitadas.
4. Para el dominio estándar, conserva las variables de sistema de Vercel habilitadas y deja `SITE_URL` sin definir. La compilación usa `VERCEL_PROJECT_PRODUCTION_URL` o, si falta, `VERCEL_URL`. Para un dominio propio puedes definir `SITE_URL` con su URL HTTPS y barra final y volver a desplegar.

No incluyas tokens ni el directorio local `.vercel/` en el repositorio.

## Administrar cartelera, calendario y votación

- **Película del día** muestra la misma ficha de TMDB durante todo el día en Paraguay. Para cambiar la rotación de 60 películas, edita los identificadores de `dailyIds` en `api/recommendations.mjs`. Se consultan el póster, la sinopsis, la puntuación, los géneros, la duración y el tráiler oficial cuando está disponible.
- **¿Qué vemos hoy?** usa una selección de hasta 100 títulos ya estrenados de TMDB entre películas, series, anime y K-dramas. Los giros y filtros por género se resuelven en el navegador. La selección se guarda en caché hasta seis horas o hasta la medianoche de Asunción, lo que ocurra antes.
- Cuando falta la ficha del día o una categoría de la ruleta, la web usa el catálogo local para cubrir esa parte. La selección de 12 obras en `src/data/catalog.ts` usa ilustraciones de `public/posters/`. Mantén el orden de los dos primeros títulos que también usa el chat. La función `filmOfDay` usa la fecha de Asunción y rota entre seis largometrajes. Al editar el catálogo, revisa la lista de índices de películas y los diseños en `src/ticket.ts`.
- La cartelera de TMDB consulta siete días en español y prioriza el cine de Paraguay. Los estrenos internacionales están identificados. La función usa caché de seis horas. Sin token o si falla el servicio, se mantiene la selección editorial. La marca en `public/tmdb.svg` se incluye para la atribución de los datos, procedente de [Simple Icons 13.21](https://github.com/simple-icons/simple-icons/blob/13.21.0/icons/themoviedatabase.svg) según [TMDB](https://www.themoviedb.org/about/logos-attribution).
- Registra solo fechas confirmadas en `src/data/program.json`. Cada elemento de `events` lleva `id` único con letras, números y guiones, `title`, `kind`, `start` y `end`. Usa fecha y hora ISO 8601 con el desfase de Asunción, por ejemplo el formato AAAA-MM-DDTHH:mm:ss-03:00. El fin debe ser posterior al inicio. El sitio convierte a America/Asuncion y el calendario ICS exporta en UTC. Los especiales históricos conservan sus JSON originales.
- Cada elemento de `polls` lleva esos mismos campos y `options`, una lista de al menos dos objetos con `name` y `poster` (ruta pública local). No reutilices un ID ni cambies el orden de opciones tras abrir la encuesta. Mantén la fila para mostrar resultados al cierre. Las listas empiezan vacías. Los datos de ensayo en `tests/` solo existen en las pruebas.
- Para activar los premios, las encuestas y el muro de recomendaciones, sigue la [guía de configuración y diagnóstico de Redis](docs/CLUB.md#votación-y-muro). Configura una base Upstash Redis autorizada en Vercel, con `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` de lectura y escritura. Usa bases separadas para Preview y Production, revisa la cuota del plan y vuelve a desplegar. No subas claves ni archivos .env. Antes de abrir al público comprueba en Preview la escritura, persistencia, segundo voto y cierre. Sin servicio disponible se desactiva la votación.
- El servidor valida periodo y opción, usa la IP de Vercel como límite por encuesta y almacena una huella HMAC temporal en Redis, sin guardar allí la dirección en claro. Las redes compartidas pueden bloquear a varios usuarios y otra red puede permitir repetir. Rotar el token cambia las huellas. La deduplicación caduca una hora después del cierre, los recuentos permanecen. Esta medida no identifica a cada persona.

El servidor local de Vite no ejecuta las funciones de Vercel. Las pruebas locales usan respuestas controladas. No se requieren cambios en Enzonic ni en WhatsApp.

### Activar TMDB en Vercel

1. En [TMDB](https://www.themoviedb.org/settings/api), copia **API Read Access Token**. Usa el token de lectura largo.
2. En [Settings → Environment Variables del proyecto](https://vercel.com/alvaro-galeano/cinephiles-web/settings/environment-variables), selecciona **Add Environment Variable**. Escribe `TMDB_READ_TOKEN` en **Key** y pega el token en **Value**. Evita el prefijo `VITE_`, los archivos del repositorio y el chat.
3. Selecciona **Preview** y la rama `feat/cinephiles-v2` si aparece el selector de ramas. Activa **Sensitive** y guarda. Si ya existe la variable, edítala en el ámbito de la rama.
4. Despliega la rama después de guardar. Sirve tanto un nuevo commit como **Deployments → menú del último despliegue de esa rama → Redeploy**. Los cambios de variables no se aplican a despliegues anteriores.
5. Abre [el diagnóstico de la Preview](https://cinephiles-web-git-feat-cinephiles-v2-alvaro-galeano.vercel.app/api/releases?estado=1) con tu cuenta de Vercel. «TMDB conectado» confirma que el servidor consultó la cartelera. Si falta la variable, revisa el proyecto, la rama y la fecha del despliegue. Si TMDB rechaza el acceso, verifica el token de lectura. El diagnóstico usa `VERCEL_ENV=preview` y no muestra la credencial.
6. El [diagnóstico de recomendaciones](https://cinephiles-web-git-feat-cinephiles-v2-alvaro-galeano.vercel.app/api/recommendations?estado=1) indica la fecha de Asunción, el título del día y cuántas fichas de TMDB obtuvo la ruleta por formato. También puedes ejecutar `npm run build && node scripts/check-tmdb.mjs` en un entorno que ya tenga la variable privada para comprobar ambas funciones con datos reales.
7. Revisa [Especiales](https://cinephiles-web-git-feat-cinephiles-v2-alvaro-galeano.vercel.app/#especiales). Si TMDB devuelve títulos, aparecen en **Estrenos de la semana**. Las rutas `/api/releases` y `/api/recommendations` devuelven los datos en JSON. La portada, el buscador, las fichas y los cuatro juegos del [Club](https://cinephiles-web-git-feat-cinephiles-v2-alvaro-galeano.vercel.app/#club) usan esa misma variable a través de `/api/cinema`. La consulta `/api/cinema?view=club` devuelve las películas para jugar. Configura el entorno **Production** cuando apruebes la publicación.
