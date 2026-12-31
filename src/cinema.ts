import { useEffect, useState } from "react";
import { asset } from "./asset";
import { catalog, dayKey } from "./data/catalog";
import { readLocal, saveLocal } from "./audio";
export type Movie = {
  ref: string;
  title: string;
  poster?: string;
  backdrop?: string;
  date?: string;
  score?: string;
  role?: string;
  summary?: string;
};
export type Collection = { items: Movie[]; birthdays?: Movie[]; day?: string };
export type Detail = Movie & {
  genres?: string[];
  runtime?: number | null;
  seasons?: number;
  cast?: Movie[];
  directors?: Movie[];
  related?: Movie[];
  born?: string;
  place?: string;
  trailer?: string | null;
  markets?: Record<
    string,
    { options: Record<string, string[]>; link?: string }
  >;
};
export const online = Boolean(import.meta.env.RELEASES);
const refs = [
  "movie/11216",
  "tv/70523",
  "movie/129",
  "tv/129888",
  "movie/157336",
  "tv/19885",
  "movie/372058",
  "tv/128883",
  "movie/773",
  "tv/87739",
  "movie/4935",
  "tv/70593",
];
const original = catalog.map((v, i) => ({
  ...v,
  ref: refs[i],
  date: v.year,
}));
export const library = [
  ...original,
  {
    ref: "movie/313369",
    title: "La La Land",
    date: "2016",
    genres: ["Música", "Romance"],
    summary:
      "Una actriz y un pianista intentan abrirse camino en Los Ángeles mientras sus sueños los llevan en direcciones distintas.",
    poster: asset("/images/studio.webp"),
  },
  {
    ref: "movie/16869",
    title: "Bastardos sin gloria",
    date: "2009",
    genres: ["Bélica", "Drama"],
    summary:
      "En el París ocupado, una proyección de cine hace coincidir dos planes de venganza que cambiarán el curso de la historia.",
    poster: asset("/images/vertical.webp"),
  },
];
export const category = (item: Movie) =>
  item.ref.startsWith("person/")
    ? "Persona"
    : item.ref.startsWith("tv/")
      ? "Serie"
      : "Película";
export const displayDate = (date: string) =>
  date.length === 4
    ? date
    : new Intl.DateTimeFormat("es", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(date));
export function panel(route: string) {
  window.dispatchEvent(new CustomEvent("cinema:open", { detail: route }));
}
export function filmRef(link?: string) {
  return link?.match(/themoviedb\.org\/(movie\/\d+|tv\/\d+)/)?.[1];
}
export function openFilm(ref: string) {
  if (ref.startsWith("movie/") || ref.startsWith("tv/")) stamp("Ficha");
  panel(ref);
}
const visit = new Set<string>();
export function stamp(key: string) {
  visit.add(key);
  saveLocal("stamp:" + key, "1");
  window.dispatchEvent(new Event("cinema:stamp"));
}
export const hasStamp = (key: string) =>
  visit.has(key) || readLocal("stamp:" + key) === "1";

const inflight = new Map<string, Promise<unknown>>();
function request(path: string) {
  let data = inflight.get(path);
  if (!data) {
    data = fetch("/api/cinema?" + path, { signal: AbortSignal.timeout(12500) })
      .then(async (r) => {
        if (!r.ok || !r.headers.get("content-type")?.includes("json"))
          throw Error();
        return r.json();
      })
      .finally(() => inflight.delete(path));
    inflight.set(path, data);
  }
  return data;
}
export function useCinema<T = Collection>(path: string) {
  const [state, set] = useState<{ path: string; data?: T }>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!online || !path) return;
    let alive = true;
    request(path)
      .then((data) => {
        if (alive) set({ path, data: data as T });
      })
      .catch(() => {
        if (alive) set({ path });
      });
    return () => {
      alive = false;
    };
  }, [path, attempt]);
  const ready = state?.path === path;
  return {
    data: ready ? state.data : undefined,
    pending: !!path && online && !ready,
    reload: () => {
      set(undefined);
      retry((n) => n + 1);
    },
  };
}
export function useDay() {
  const [day, set] = useState(() => dayKey());
  useEffect(() => {
    const update = () => set(dayKey());
    const interval = setInterval(update, 60000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return day;
}
