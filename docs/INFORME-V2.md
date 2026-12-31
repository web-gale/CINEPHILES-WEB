# CINEPHILES 2.0 · Informe de revisión

[Ver la Preview de Vercel](https://cinephiles-web-git-feat-cinephiles-v2-alvaro-galeano.vercel.app/) · [Revisar los cambios en GitHub](https://github.com/web-gale/CINEPHILES-WEB/pull/1)

La actualización está en `feat/cinephiles-v2`. Vercel confirmó el despliegue de la rama. La solicitud #1 queda en borrador hasta recibir aprobación. La portada pública sigue apuntando a la versión anterior en `main`.

La portada conserva la sala roja y dorada, el emblema y «Tu butaca está lista». Los cuatro carteles enlazan a las invitaciones originales. A continuación se puede consultar a CINEBOT, elegir qué ver y crear una entrada sin enviar el apodo al servidor. Siguen disponibles la historia, el fundador Alvaro G., el equipo, el contacto de aportadores, el recuento informado, las normas, las preguntas, los enlaces a Instagram y TikTok, los especiales y los resultados históricos. No se modificaron la configuración de comunidad, GitHub Pages ni Enzonic.

## Comparación y capturas

| Antes | Ahora |
|---|---|
| [Portada anterior](antes.jpg) | [Telón](intro.jpg) y [portada con accesos rápidos](inicio-1366.jpg) |
| [Salas anteriores](antes-salas.jpg) | [Cuatro carteles, normas e invitaciones](salas-1366.jpg) |

| Sección | PC | Tablet | Celular |
|---|---|---|---|
| Inicio | [1366](inicio-1366.jpg) | [820](inicio-820.jpg) | [390](inicio-390.jpg) |
| Salas | [1366](salas-1366.jpg) | [820](salas-820.jpg) | [390](salas-390.jpg) |
| CINEBOT | [1366](cinebot-1366.jpg) | [820](cinebot-820.jpg) | [390](cinebot-390.jpg) |
| Especiales | [1366](especiales-1366.jpg) | [820](especiales-820.jpg) | [390](especiales-390.jpg) |
| Entrada | [1366](entrada-1366.jpg) | [820](entrada-820.jpg) | [390](entrada-390.jpg) |

Las capturas se tomaron en Chromium local antes de la conexión de Especiales a TMDB. Para ver cada sección completa, el script amplía la altura tras capturar la portada. La comparación inicial usa las capturas guardadas de la misma revisión que GitHub identifica como publicada. La red del entorno rechazó el dominio de producción y el de Preview con HTTP 403. Chrome compartido tampoco pudo iniciar la navegación. No se pudo verificar visualmente el sitio remoto. Vercel puede pedir acceso al equipo si está habilitada la protección de previews.

## Estado de las 39 propuestas

«Implementada» indica que la función está en la rama. Las pruebas específicas y sus límites se detallan al final.

| N.º | Propuesta | Estado y alcance |
|---|---|---|
| 1 | Introducción | Implementada. Telón de terciopelo, proyector, polvo, insignia y luces. Termina sola en 3,5 s, una vez por sesión. Se omite automáticamente con movimiento reducido o enlace profundo. |
| 2 | Profundidad | Implementada con capas de imagen, máscaras, perspectiva y paralaje de cursor y desplazamiento. |
| 3 | Viaje a las salas | Implementada. Luces escalonadas, acercamiento y enlace interno con foco y navegación atrás. |
| 4 | Logotipo | Implementada. Oro, relieve, reflejo y reacción a puntero y presión. |
| 5 | Transiciones | Implementada. Encuadres progresivos, fundidos y revelación de carteles. |
| 6 | Botones | Implementada. Reflejo, presión, magnetismo, foco y estados de carga. |
| 7 | Sonidos | Implementada. Seis efectos sintetizados localmente. El sonido empieza apagado y recuerda la elección. |
| 8 | Cabra secreta | Implementada. Cinco pulsaciones abren la escena de la mascota y desbloquean la edición de colección. |
| 9 | Portada | Implementada. WhatsApp, salas, redes y compartir. |
| 10 | Recorrido | Implementada. Nueve etapas con los identificadores originales. |
| 11 | Carteles | Implementada. Acceso art déco, palomitas, corona VIP y estudio de CINEBOT. |
| 12 | Información | Implementada. Condiciones VIP visibles y normas completas desplegables. |
| 13 | Accesos de CINEBOT | Implementada. La demo y la invitación a WhatsApp tienen enlaces separados. |
| 14 | Barra inferior | Implementada. Cuatro accesos, áreas seguras y ocultamiento al desplazarse o interactuar con formularios. |
| 15 | Compartir | Implementada. QR descargable, copiar y compartir la invitación o la página. El QR de comunidad se decodificó localmente. |
| 16 | Estrenos | TMDB habilitado en Preview con consultas reales. Caché, datos en español, prioridad a Paraguay, atribución y tráiler oficial cuando existe. |
| 17 | Película diaria | Ficha de TMDB con rotación entre 60 películas por fecha de Asunción y seis largometrajes de respaldo. |
| 18 | Ruleta | Hasta 100 títulos de TMDB, filtros por formato y género, sinopsis y enlace a la ficha. Doce obras locales cubren las categorías sin resultados. |
| 19 | Encuestas | Historial conservado. Servidor y controles preparados. Falta Redis y una votación confirmada. La limitación por IP puede afectar a quienes comparten red. |
| 20 | Agenda | Implementada. Fechas de Asunción, cuenta regresiva, estado y descarga ICS. Probada con datos temporales. Sin fechas nuevas inventadas. |
| 24 | Entrada 3D | Implementada. Dos caras con nombre, sala, butaca, género, edición, emblema, fecha, frase y QR. Se descarga o comparte la cara visible. |
| 25 | Butacas | Implementada. 64 lugares simbólicos con confirmación y opción automática. |
| 26 | Impresión | Implementada. Salida gradual, perforación, sello y luz. PNG de 2100 × 900. |
| 27 | Colección | Implementada. Siete diseños, memoria de edición, guardado explícito y eliminación local. |
| 29 | Personaje | Implementada. Saludo, parpadeo, reacción al cursor, sueño y celebración en la demo. |
| 30 | Chat | Implementada. Conserva los cinco comandos y añade fichas ilustradas. Sigue identificado como simulación local. |
| 32 | Guía | Implementada. Seis consultas predefinidas con enlaces internos. |
| 33 | PC | Implementada. Escenario panorámico, navegación horizontal y cuatro carteles en pantallas amplias. |
| 34 | Tablet | Implementada. Dos columnas, controles táctiles y ajustes verticales y horizontales. |
| 35 | Celular | Implementada desde 320 px. Fondo vertical, controles y boleto adaptables. Falta comprobar navegadores integrados en equipos físicos. |
| 36 | Adaptación | Implementada. Partículas y capas según recursos, WebGL bajo demanda y alternativa con movimiento reducido. |
| 37 | Repeticiones | Implementada. Se retiraron nombres duplicados y se simplificaron los créditos. |
| 38 | Clasificación | Implementada. Podio seguido de clasificación desplegable. |
| 39 | Cabecera | Implementada. Menú Comunidad, accesos directos y entrada con etiqueta accesible. |
| 40 | Accesibilidad | Mejoras implementadas. Foco, contraste, objetivos táctiles, teclado y axe. Pendiente una auditoría manual completa de WCAG 2.2 AA. |
| 41 | Bloqueo de intro | Implementada. Contenido inerte y liberación por temporizador independiente de la carga de imágenes. |
| 43 | Rendimiento | Optimizado y medido localmente. La fluidez y la latencia aún requieren validación en dispositivos reales. |
| 44 | Vista social | Implementada. [Portada de 1200 × 630](../public/portada.jpg), Open Graph, Twitter Cards, favicon y URL canónica. Pendiente comprobar cómo la almacenan las redes. |
| 46 | Independencia | Conservada. La web usa el navegador y las funciones de Vercel. No hay comunicación de la demo con el servidor del bot. |

Quedaron fuera los puntos 21, 22, 23, 28, 31, 42 y 45, conforme al alcance solicitado.

## Pruebas y límites

- Pasaron las 25 pruebas de Playwright y las tres pruebas de servidor con Node. La compilación de producción y la comprobación de TypeScript finalizaron correctamente. Sin errores de consola detectados durante la suite del navegador.
- Celulares de 320 × 640, 360 × 800, 375 × 812, 390 × 844, 412 × 915 y 430 × 932. Tablets de 768 × 1024, 820 × 1180, 1024 × 768 y 1024 × 1366. Escritorio de 1280 × 720, 1366 × 768, 1440 × 900, 1920 × 1080 y 2560 × 1440.
- Se comprobó la navegación en los 15 tamaños y una rotación táctil a 844 × 390. Se revisaron capturas, se ajustó la barra inferior para evitar superposiciones prolongadas y se repitieron las pruebas. Se verificaron la intro, movimiento reducido, teclado, reglas, enlaces configurados, comandos, trivia, ruleta, selección, guardado, descarga y decodificación con jsQR de ambas caras y del QR independiente.
- Axe se ejecutó a 390 y 1366 px con reglas A y AA aplicables hasta WCAG 2.2, sin infracciones detectadas en esas vistas. No sustituye una auditoría completa con tecnologías de asistencia.
- Se verificaron el control y la preferencia de sonido, sin escucha física de los altavoces. Web Share se simuló. No se enviaron mensajes, no se aceptaron invitaciones y no se comprobó su vigencia dentro de WhatsApp. Los ensayos locales de calendario, TMDB y Redis utilizaron datos controlados. La comprobación de TMDB con datos reales se realiza por separado en Vercel. La red denegó la descarga de Firefox y WebKit. Quedan pendientes equipos físicos y navegadores internos de WhatsApp, Instagram y TikTok.

### Rendimiento de laboratorio

Una ejecución de Chromium 156 sin interfaz, con compilación de producción servida en localhost y sin limitar la red. Se midieron la carga, la intro y el recorrido desde «Ver las 4 salas» hasta generar y girar la entrada.

| Pantalla | LCP | CLS acumulado | Cuadros/s estimados durante la intro | Mayor duración de evento observada | Memoria JS al inicio y al final |
|---|---|---|---|---|---|
| 1366 × 768 | 0,50 s | 0,025 | 44 | 256 ms | 4 → 6 MiB |
| 390 × 844 | 0,48 s | 0,090 | 52 | 120 ms | 4 → 6 MiB |

Se usaron PerformanceObserver, requestAnimationFrame y Runtime.getHeapUsage. LCP y CLS quedaron dentro de los objetivos en estas muestras. El LCP puede corresponder al telón y la página se habilita a los 3,5 s. No se alcanzaron 60 cuadros/s en el entorno. El máximo de escritorio superó 200 ms aun después de optimizar la textura del boleto. La duración máxima de evento no equivale al INP de campo. Faltan métricas de visitantes reales. El módulo diferido de Three.js conserva un aviso de tamaño de Vite de 567 kB antes de comprimir, unos 142 kB con gzip.

## Archivos y administración

- `src/main.tsx`, `src/components/Theater.tsx`, `src/motion.ts`, `src/audio.ts` y hojas de estilo coordinan navegación, efectos y rendimiento. `Ticket.tsx`, `src/ticket.ts`, `Bot.tsx` y `Shared.tsx` reúnen las experiencias locales.
- `Billboard.tsx`, `Agenda.tsx`, `Specials.tsx`, `src/data/catalog.ts` y `src/data/program.json` gestionan contenido. `api/releases.mjs` y `api/polls.mjs` conservan las credenciales en el servidor. `index.html`, `vite.config.ts`, `vercel.json` y `public/` contienen metadatos, caché y recursos.
- No se agregaron dependencias al proyecto. Se reutilizan React, Vite, TypeScript, GSAP, Three.js, QRCode, Lucide, las fuentes locales y las herramientas de prueba existentes. Las ilustraciones se generaron para el sitio. La marca de TMDB se usa para atribución y su fuente está en el README.
- [Guía para editar el catálogo, añadir eventos y abrir votaciones](../README.md#administrar-cartelera-calendario-y-votación). Configura en Vercel las variables privadas **TMDB_READ_TOKEN**, **UPSTASH_REDIS_REST_URL** y **UPSTASH_REDIS_REST_TOKEN** en el entorno adecuado y vuelve a desplegar. No compartas las claves en el chat. No se creó ninguna cuenta ni se contrató ningún plan.

## Publicación y recuperación

La rama de trabajo genera una Preview en cada actualización. Antes de aprobar, revisa la página en un teléfono y comprueba los destinos de WhatsApp. Tras la aprobación, fusionar la solicitud en main activa la publicación de Vercel. Si se descarta ahora, basta con cerrar la solicitud sin fusionar.

La referencia de recuperación es [cec20e8](https://github.com/web-gale/CINEPHILES-WEB/commit/cec20e85fdeb5fb7df08c129b8803af2d1a1807f), también guardada localmente como `backup/cinephiles-v1`. Si hay que retirar la actualización después de publicarla, usa el despliegue previo de producción en Vercel y revierte la solicitud fusionada desde GitHub con Revert. Verifica la rama de reversión y su Preview antes de integrarla. Así se conserva el historial.
