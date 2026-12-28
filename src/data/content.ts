import { community as c, vip } from "../config/community";
export const original = "🎬 𝐜ĮｎєƤђĮ𝓁𝔼ѕ 🎞🐐";
export const about = [
  "Somos una comunidad de apasionados por el séptimo arte, donde cada película abre una conversación y cada integrante forma parte de una historia.",
  "Desde los grandes clásicos hasta los estrenos más esperados, en CINEPHILES siempre hay algo nuevo por descubrir.",
];
export const rules = [
  "Solo los administradores pueden publicar.",
  "Es obligatorio reaccionar a los aportes.",
  "CINEBOT revisa la actividad cada semana.",
  "Los integrantes con cero reacciones semanales pueden ser eliminados por inactividad.",
];
export const rooms = [
  {
    title: "Comunidad oficial",
    name: "𝕮𝖔𝖒𝖚𝖓𝖎𝖉𝖆𝖉 𝖉𝖊 " + original,
    image: "proyector",
    description:
      "El punto de entrada a todos nuestros grupos, actividades y novedades.",
    cta: "Unirme a la comunidad",
    url: c.communityUrl,
  },
  {
    title: "Grupo principal",
    name: original,
    image: "popcorn",
    description:
      "Conversaciones, recomendaciones, debates, películas, series, anime y documentales.",
    cta: "Entrar al grupo",
    url: c.mainGroupUrl,
  },
  {
    title: "Cartelera VIP",
    name: "👑 𝐜ĮｎєƤђĮ𝓁𝔼ѕ VIP | CARTELERA 🎞️",
    image: "vip",
    description: "Nuestra selección exclusiva de aportes.",
    cta: c.vipByRequest ? "Solicitar acceso VIP" : "Acceder a la cartelera",
    url: vip,
    rules,
  },
  {
    title: "CINEBOT",
    name: "🤖🎬 CINEBOT | CENTRO DE CONTROL 🎬🤖",
    image: "bot",
    description:
      "Búsquedas, fichas cinematográficas, recomendaciones, trivias, rankings y juegos. Escribe .menu para empezar.",
    cta: "Descubrir CINEBOT",
    url: c.cinebotGroupUrl,
  },
];
export const faq = [
  [
    "¿Cómo ingreso a los grupos?",
    "Elige una sala y pulsa su botón para abrir WhatsApp. Si dice «Próximamente», la invitación todavía no está disponible.",
  ],
  [
    "¿Qué reglas de convivencia tenemos?",
    "Respeta a los demás integrantes y al equipo de administración. Evita ataques personales y sigue las indicaciones de moderación.",
  ],
  [
    "¿Qué contenido está prohibido?",
    "No se permite el spam, la publicidad sin autorización ni el contenido explícito o ilegal.",
  ],
  [
    "¿Puedo hablar del final de una película?",
    "Avisa antes de cualquier spoiler. Identifica la obra y deja espacio para que los demás puedan evitar leer la revelación.",
  ],
  [
    "¿Cómo utilizo CINEBOT?",
    "Escribe .menu en el grupo de CINEBOT para ver los comandos. Úsalos en su sala, uno a la vez, y espera la respuesta antes de repetirlos.",
  ],
  ["¿Cómo mantengo mi lugar en Cartelera VIP?", rules.join(" ")],
  [
    "¿Cómo puedo colaborar?",
    "En Equipo encontrarás «Quiero ser aportador». Cuando esté habilitado, podrás consultar los requisitos con el equipo por WhatsApp.",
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
