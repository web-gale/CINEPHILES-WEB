import { community as c, vip } from "../config/community";
export const original = "🎬 𝐜ĮｎєƤђĮ𝓁𝔼ѕ 🎞🐐";
export const about = [
  "Somos una comunidad de apasionados por el séptimo arte, donde cada película abre una conversación y cada integrante forma parte de una historia.",
  "Desde los grandes clásicos hasta los estrenos más esperados, en CINEPHILES siempre hay algo nuevo por descubrir.",
];
const respect =
  "Respeta a todos los integrantes. No se permiten insultos, acoso ni discriminación.";
const spam =
  "No envíes spam, publicidad, cadenas ni enlaces externos sin autorización.";
const restricted =
  "Se prohíbe el contenido para adultos (+18 o NSFW), la violencia gráfica (gore) y el material ilegal.";
const spoilers = "Avisa antes de revelar spoilers.";
const staff =
  "Respeta al equipo de administración y trata cualquier reclamo por privado.";
const mainRules = [
  respect,
  spam,
  restricted,
  spoilers,
  "Mantén la conversación centrada en el cine y el entretenimiento.",
  staff,
];
const botRules = [
  respect,
  spam,
  restricted,
  spoilers,
  "Evita repetir comandos o saturar a CINEBOT.",
  "Mantén debates sanos y respetuosos.",
  "Cuida tu privacidad y la de los demás.",
  staff,
  "Mantén la temática de la sala.",
  "Aprende, compite y diviértete.",
];
const vipRules = [
  "Solo los administradores pueden publicar.",
  "Es obligatorio reaccionar a los aportes y mensajes de los administradores.",
  "CINEBOT revisa la actividad cada semana y elimina automáticamente a quienes registran cero reacciones.",
  "Una reacción semanal basta para mantener tu lugar y apoyar a los aportadores.",
];
export const rooms = [
  {
    title: "Comunidad oficial",
    name: "𝕮𝖔𝖒𝖚𝖓𝖎𝖉𝖆𝖉 𝖉𝖊 " + original,
    image: "entrada",
    pitch:
      "La puerta a todos los grupos, actividades y novedades de nuestra comunidad.",
    description:
      "El punto de entrada a todos nuestros grupos, actividades y novedades.",
    cta: "Unirme a la comunidad",
    url: c.communityUrl,
  },
  {
    title: "Grupo principal",
    name: original,
    image: "popcorn",
    pitch:
      "Recomendaciones, debates y aportes diarios. De los clásicos al anime y los K-dramas.",
    description:
      "Debate sobre películas y personajes, recomienda series, K-dramas, anime, animación y documentales, y descubre los aportes diarios.",
    cta: "Entrar al grupo",
    url: c.mainGroupUrl,
    rulesTitle: "Reglas del grupo principal",
    rules: mainRules,
  },
  {
    title: "Cartelera VIP",
    name: "👑 𝐜ĮｎєƤђĮ𝓁𝔼ѕ VIP | CARTELERA 🎞️",
    image: "vip",
    pitch: "Estrenos, películas y series sin chat.",
    description:
      "Estrenos, películas, series, K-dramas, anime, animación, documentales y noticias de cine en una cartelera sin mensajes de chat.",
    cta: c.vipByRequest ? "Solicitar acceso VIP" : "Acceder a la cartelera",
    url: vip,
    highlights: [
      "Solo publican administradores.",
      "Mínimo una reacción semanal.",
      "Expulsión automática con cero reacciones.",
    ],
    rules: vipRules,
    rulesTitle: "Ver reglas completas",
  },
  {
    title: "CINEBOT",
    name: "🤖🎬 CINEBOT | CENTRO DE CONTROL 🎬🤖",
    image: "bot",
    pitch: "Fichas, recomendaciones, trivias y juegos. Empieza con .menu.",
    description:
      "Escribe .menu para empezar. Busca películas, series, anime, animación, actores, actrices y personajes. Recibe recomendaciones personalizadas y participa en trivias, juegos, rankings y desafíos.",
    cta: "Entrar al grupo de WhatsApp",
    url: c.cinebotGroupUrl,
    rulesTitle: "Reglas de CINEBOT",
    rules: botRules,
  },
];
export const faq = [
  [
    "¿Cómo ingreso a los grupos?",
    "Elige una sala, revisa sus reglas y pulsa el botón de acceso. WhatsApp te mostrará la invitación para que confirmes tu ingreso.",
  ],
  ["¿Qué reglas de convivencia tenemos?", [respect, staff].join(" ")],
  ["¿Qué contenido está prohibido?", [spam, restricted].join(" ")],
  [
    "¿Puedo hablar del final de una película?",
    "Avisa antes de cualquier spoiler. Identifica la obra y deja espacio para que los demás puedan evitar leer la revelación.",
  ],
  [
    "¿Cómo utilizo CINEBOT?",
    "Escribe .menu en el grupo de CINEBOT para ver los comandos. Úsalos en su sala, uno a la vez, y espera la respuesta antes de repetirlos.",
  ],
  ["¿Cómo mantengo mi lugar en Cartelera VIP?", vipRules.join(" ")],
  [
    "¿Cómo puedo colaborar?",
    "En Equipo, pulsa «Quiero ser aportador». Se abrirá WhatsApp con un mensaje que puedes revisar y enviar para consultar los requisitos.",
  ],
];
export type Special = {
  title: string;
  image: string;
  order: number;
  votes?: Record<string, number>;
};
export const specials = Object.values(
  import.meta.glob<Special>("./specials/*.json", {
    eager: true,
    import: "default",
  }),
).sort((a, b) => a.order - b.order);
