import { asset } from "../asset";
export type Recommendation = {
  title: string;
  type: string;
  genres: string[];
  year: string;
  summary: string;
  poster: string;
  tmdb?: string;
  rating?: string | null;
  runtime?: number | null;
  trailer?: string | null;
};
export const catalog: Recommendation[] = [
  [
    "Cinema Paradiso",
    "Películas",
    "Drama",
    "1988",
    "Un director vuelve a Sicilia y recuerda al proyeccionista que le abrió las puertas del cine de su pueblo.",
  ],
  [
    "Dark",
    "Series",
    "Ciencia ficción",
    "2017",
    "La desaparición de un chico en Winden une los secretos de cuatro familias a través del tiempo.",
  ],
  [
    "El viaje de Chihiro",
    "Anime",
    "Fantasía",
    "2001",
    "Chihiro deberá trabajar en una casa de baños para espíritus si quiere rescatar a sus padres.",
  ],
  [
    "Veinticinco, veintiuno",
    "K-dramas",
    "Romance",
    "2022",
    "Una esgrimista y un joven que intenta salir adelante se conocen durante la crisis económica de los noventa.",
  ],
  [
    "Interestelar",
    "Películas",
    "Ciencia ficción",
    "2014",
    "Un padre deja la Tierra en busca de un hogar para la humanidad. Cada hora lejos de su hija tiene un costo.",
  ],
  [
    "Sherlock",
    "Series",
    "Misterio",
    "2010",
    "En el Londres contemporáneo, un médico y un detective resuelven casos desde Baker Street.",
  ],
  [
    "Your Name",
    "Anime",
    "Romance",
    "2016",
    "Dos adolescentes despiertan en cuerpos intercambiados y se dejan mensajes para entender qué los conecta.",
  ],
  [
    "El amor es como el chachachá",
    "K-dramas",
    "Romance",
    "2021",
    "Una dentista abre su consulta junto al mar y choca con el vecino que sabe hacer de todo.",
  ],
  [
    "Pequeña Miss Sunshine",
    "Películas",
    "Comedia",
    "2006",
    "Una familia cruza el país en una vieja camioneta para llevar a Olive a un concurso infantil.",
  ],
  [
    "Gambito de dama",
    "Series",
    "Drama",
    "2020",
    "Beth Harmon desafía a la élite del ajedrez mientras intenta dominar sus propias adicciones.",
  ],
  [
    "El castillo ambulante",
    "Anime",
    "Fantasía",
    "2004",
    "Un hechizo cambia la vida de Sophie y la lleva a cruzar la puerta de un castillo que camina.",
  ],
  [
    "Kingdom",
    "K-dramas",
    "Terror",
    "2019",
    "El príncipe heredero de Joseon investiga una epidemia que amenaza a su reino y a la corona.",
  ],
].map(([title, type, genre, year, summary], i) => ({
  title,
  type,
  genres: [genre],
  year,
  summary,
  poster: asset("/posters/" + i + ".webp"),
}));
export function dayKey(date = new Date()) {
  return date.toLocaleDateString("sv-SE", { timeZone: "America/Asuncion" });
}
export function filmOfDay(date = new Date()) {
  const movies = catalog.filter((_, i) => [0, 2, 4, 6, 8, 10].includes(i));
  return movies[
    Math.floor(Date.parse(dayKey(date)) / 86400000) % movies.length
  ];
}
