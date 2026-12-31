import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { library, online, useCinema, type Movie } from "../cinema";
import { asset } from "../asset";

export type ClubFilm = Movie & {
  poster: string;
  summary: string;
  date: string;
  genres: string[];
};
const fallback: ClubFilm[] = library.filter((f) => f.ref.startsWith("movie/"));
type Catalog = {
  films: ClubFilm[];
  remote: number;
  pending: boolean;
  reload: () => void;
};
const CatalogContext = createContext<Catalog>({
  films: fallback,
  remote: 0,
  pending: false,
  reload: () => {},
});

export const useClub = () => useContext(CatalogContext);

function merge(items: ClubFilm[]) {
  const names = new Set(items.map((f) => f.title.toLocaleLowerCase("es")));
  const ids = new Set(items.map((f) => f.ref));
  if (items.length >= 8) return items;
  return [
    ...items,
    ...fallback.filter(
      (v) => !ids.has(v.ref) && !names.has(v.title.toLocaleLowerCase("es")),
    ),
  ];
}

export function ClubCatalog({ children }: { children: ReactNode }) {
  const [near, load] = useState(() => location.hash === "#club");
  useEffect(() => {
    if (!online || near) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          load(true);
          observer.disconnect();
        }
      },
      { rootMargin: "900px" },
    );
    observer.observe(document.getElementById("club")!);
    return () => observer.disconnect();
  }, [near]);
  const { data, pending, reload } = useCinema<{ items: ClubFilm[] }>(
    near ? "view=club" : "",
  );
  const items = (data?.items || []).filter(
    (item) =>
      item.ref?.startsWith("movie/") &&
      item.poster &&
      item.date &&
      item.summary &&
      item.genres?.length,
  );
  const films = merge(items);
  return (
    <CatalogContext.Provider
      value={{
        films: films.length >= 8 ? films : fallback,
        remote: films.length >= 8 ? items.length : 0,
        pending: online && (!near || pending),
        reload,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

// En caso de error de la CDN, no se asocia el título a la imagen de otra obra.
export function Art({
  film,
  landscape = false,
}: {
  film: ClubFilm;
  landscape?: boolean;
}) {
  const [missing, set] = useState("");
  const source = landscape && film.backdrop ? film.backdrop : film.poster;
  const poster = missing === source ? film.poster : source;
  const failed = missing === film.poster;
  return (
    <img
      loading="lazy"
      decoding="async"
      alt=""
      className={failed ? "art-unavailable" : ""}
      src={failed ? asset("/claqueta.svg") : poster}
      onError={() => set(poster)}
    />
  );
}
export function year(film: ClubFilm) {
  return film.date.slice(0, 4);
}
