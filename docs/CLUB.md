# CINEPHILES · Explorar y Club

[Portada](https://cinephiles-web-git-feat-cinephiles-v2-alvaro-galeano.vercel.app/) · [Explorar](https://cinephiles-web-git-feat-cinephiles-v2-alvaro-galeano.vercel.app/#explorar) · [Club](https://cinephiles-web-git-feat-cinephiles-v2-alvaro-galeano.vercel.app/#club)

## Recorrido

| Propuestas | Dónde probarlas |
| --- | --- |
| 1–10, 33 y 35 | Entrá por la portada sin fragmento. Mové el cursor por la pantalla y los pósteres. El control junto a la lupa abre las opciones de calidad y el modo inmersivo. Esc o el botón superior permiten volver. Las sinopsis largas y la historia del grupo se pueden desplegar. |
| 11–17 y 19 | En **Explorar** podés buscar obras y personas, ver el Top 10, los estrenos internacionales de los próximos 90 días y las efemérides. Seleccioná una obra para abrir su ficha, las opciones de reproducción legal, los créditos y títulos similares. El reproductor se carga solo si elegís el tráiler oficial. |
| 21 | **Especiales** contiene la ruleta con profundidad, luces, filtros, giro y acceso desde el póster ganador a la ficha. |
| 22–25 | En **Club → Juegos** podés resolver el misterio, disputar un torneo de ocho películas, hacer el test de personaje y probar la trivia por nivel. |
| 27, 28 y 30 | En **Club → Mi butaca** encontrás el pasaporte, la sala secreta y la credencial VIP. El pasaporte recuerda actividades, géneros y fotogramas. Las tres pistas apuntan a Salas, Explorar y Nosotros. La tarjeta es un recuerdo con número local, sin permisos de acceso. |
| 31 y 32 | **Club → Comunidad** reúne la gala mensual y el muro de recomendaciones con revisión previa y spoilers ocultos. |

Las capturas se tomaron en Chromium local. [Intro](entrada-sala.jpg) · [Club en escritorio](club-desktop.jpg) · [Juego en móvil](club-mobile.jpg) · [Tarjeta](vip.jpg).

## Catálogo y preferencias

La variable privada de lectura de TMDB es la misma que usa la cartelera. Ver [activación y prueba](../README.md#activar-tmdb-en-vercel). El servidor consulta tendencias semanales, búsquedas y fichas en español. La búsqueda admite entre 2 y 80 caracteres. Esc vuelve al nivel anterior sin perder la consulta. Si falla la conexión, la web conserva la selección local.

**Dónde verla** consulta los proveedores de TMDB con atribución a JustWatch. El país inicial es Paraguay. La persona puede elegir entre los 31 países y territorios de `src/data/markets.json`. La elección queda en el navegador y no se solicita geolocalización. Un país sin datos no hereda la oferta de otro. Un título puede tener proveedores diferentes para suscripción, alquiler, compra, contenido gratuito o con anuncios. Los estrenos internacionales se muestran por fecha original y la cuenta regresiva usa la medianoche de Asunción.

Las efemérides cubren aniversarios de 5, 10, 15, 20, 25, 30, 40 y 50 años. Se intenta verificar un cumpleaños por día del índice editorial de `server/birthdays.mjs`. Solo se publica si coincide el día y mes en TMDB y la ficha no registra fallecimiento. La trivia combina tendencias fechadas y catálogo local. Si reorganizás `src/data/catalog.ts`, mantené la correspondencia de identificadores en `src/cinema.ts`.

La preferencia de movimiento reducido del sistema tiene prioridad. El modo automático contempla ahorro de datos, memoria y procesadores disponibles. Las opciones, los récords, el número de credencial y los sellos se guardan en el navegador. Los nombres ingresados para las tarjetas se dibujan localmente.

## Votación y muro

En la [configuración de Vercel](https://vercel.com/alvaro-galeano/cinephiles-web/settings/environment-variables) usá una instancia Upstash Redis autorizada, separada de producción. Agregá `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` con permiso de lectura y escritura en Preview para `feat/cinephiles-v2`, y volvé a desplegar. Sin servicio, la web deja deshabilitados los envíos. Nunca compartas esas variables ni las subas al repositorio.

Las cuatro categorías y sus nominaciones iniciales son una selección editorial en `src/data/awards.json`. El recuento se separa por mes de Asunción y categoría. Se admite un voto por dirección IP y categoría, con las limitaciones de las redes compartidas. La edición anterior muestra los resultados y los empates. Evitá reordenar las opciones existentes, porque los votos se registran por índice. Si cambiás una lista, usá otro identificador para evitar atribuir votos anteriores a nuevos títulos.

Las recomendaciones se envían a una cola privada, con un máximo de 300 pendientes y un envío por dirección IP cada cinco minutos. El límite se almacena con una huella temporal. El muro solo lee los últimos 50 mensajes aprobados. Revisá título, alias, enlaces, datos personales y la marca de spoiler antes de aprobar. Los mensajes pendientes permanecen en Redis hasta su revisión.

En una terminal privada de administración con las mismas dos variables de Upstash configuradas, ejecutá desde la raíz del proyecto los comandos que necesites. Reemplazá `ID` por el identificador que imprime la lista.

```sh
node scripts/moderate.mjs pendientes
node scripts/moderate.mjs aprobar ID
node scripts/moderate.mjs rechazar ID
node scripts/moderate.mjs publicadas
node scripts/moderate.mjs retirar ID
```

No hay controles de administración públicos. Antes de abrir el muro a la comunidad, verificá en Preview el ciclo de envío, revisión, publicación y retiro con una recomendación de prueba.

## Verificación

Ejecutá `npm run build`, `node --test tests/api.mjs` y `npm test -- --fully-parallel` con Chromium disponible. Las pruebas locales de red usan respuestas controladas. El control opcional `node scripts/check-tmdb.mjs` usa los datos reales tras una compilación con la variable de lectura. No imprime la credencial.
