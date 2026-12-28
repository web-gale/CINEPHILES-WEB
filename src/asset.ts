// Las rutas de public/ siguen la base del despliegue, incluso en GitHub Pages.
export function asset(path: string) {
  return path.startsWith("/") && !path.startsWith("//")
    ? import.meta.env.BASE_URL + path.slice(1)
    : path;
}
