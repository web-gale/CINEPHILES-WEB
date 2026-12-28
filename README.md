# CINEPHILES — Tu butaca está lista.

Web de la comunidad de WhatsApp fundada por Alvaro G. Presenta las salas, las normas y los especiales. Incluye una demo local de CINEBOT y un recuerdo descargable. No almacena películas ni necesita cuentas, servicios de pago o un servidor de aplicaciones.

![Portada de CINEPHILES](docs/inicio-1366.jpg)

## Ejecutar el proyecto

1. Instala Node.js 24 LTS y npm. Abre una terminal en la carpeta que contiene `package.json`.
2. Ejecuta `npm ci` para instalar las versiones registradas en `package-lock.json`.
3. Ejecuta `npm run dev` y abre la dirección local que muestra Vite. El puerto predeterminado es 5173.
4. Para comprobar el resultado optimizado, ejecuta `npm run build` y luego `npm run preview`. La compilación valida TypeScript y genera `dist/`. Detén cada servidor con Ctrl+C.

La única marca persistente de la interfaz se guarda en `sessionStorage` con la clave `premiere`. Para repetir la intro, abre una nueva sesión sin fragmento de navegación y con las animaciones habilitadas. El sonido comienza apagado. Pulsa cinco veces el emblema de la cabra para ver la sorpresa.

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

En «Mi entrada» escribe un nombre, elige género y color, y genera la butaca. Canvas dibuja un PNG de 2100 × 900. El QR aparece solo si hay invitación. Se admite compartir el archivo en navegadores compatibles con Web Share en contexto seguro. En los demás, descarga el PNG. El nombre permanece en memoria local y en el archivo que decidas guardar o enviar. La butaca es aleatoria y simbólica, sin reserva ni verificación de membresía.

## Pruebas y capturas

1. Con las dependencias instaladas, ejecuta `npx playwright install chromium` una vez o define `CHROMIUM_PATH` con la ruta a un Chromium existente.
2. Ejecuta `npm run build` seguido de `npm test`. Deja libres los puertos 4173 y 5182. Playwright inicia los servidores de prueba. Se comprueban navegación, desbordes de 320 a 1920 px, sonido, trivia, preguntas, entrada, descarga, simulación de Web Share y accesibilidad automática con axe. Se decodifica el QR de la invitación configurada. Una segunda prueba inyecta la dirección del servidor de prueba, decodifica el PNG y verifica el destino sin contactar WhatsApp.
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

1. Desde la carpeta con `package.json`, ejecuta `npx vercel login` y autoriza el dispositivo en tu navegador.
2. Ejecuta `npx vercel link --scope alvaro-galeano`. Elige el proyecto de CINEPHILES o créalo si aún no existe. Verifica el equipo y la carpeta antes de continuar.
3. Ejecuta `npx vercel deploy --prod --scope alvaro-galeano`. Verifica la URL devuelta, las imágenes, el QR, la portada social y el mapa del sitio.
4. Para el dominio estándar, conserva las variables de sistema de Vercel habilitadas y deja `SITE_URL` sin definir. La compilación usa `VERCEL_PROJECT_PRODUCTION_URL` o, si falta, `VERCEL_URL`. Para un dominio propio puedes definir `SITE_URL` con su URL HTTPS y barra final y volver a desplegar.

No incluyas tokens ni el directorio local `.vercel/` en el repositorio.
