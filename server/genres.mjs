// Nombres comunes para los filtros de cine y televisión.
const genres = {
  12: "Aventura",
  14: "Fantasía",
  16: "Animación",
  18: "Drama",
  27: "Terror",
  28: "Acción",
  35: "Comedia",
  36: "Historia",
  37: "Wéstern",
  53: "Suspenso",
  80: "Crimen",
  99: "Documental",
  878: "Ciencia ficción",
  9648: "Misterio",
  10402: "Música",
  10749: "Romance",
  10751: "Familia",
  10752: "Bélica",
  10759: ["Acción", "Aventura"],
  10762: "Infantil",
  10763: "Noticias",
  10764: "Reality",
  10765: ["Ciencia ficción", "Fantasía"],
  10766: "Telenovela",
  10767: "Entrevistas",
  10768: "Guerra y política",
  10770: "Película de TV",
};

export function genreLabels(item) {
  const ids = item.genre_ids ?? item.genres?.map((g) => g.id) ?? [];
  return [...new Set(ids.flatMap((id) => genres[id] ?? []))];
}
