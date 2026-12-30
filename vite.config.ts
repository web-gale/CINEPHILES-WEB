import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const host =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const address =
    loadEnv(mode, process.cwd(), "SITE_").SITE_URL ||
    (host ? `https://${host}/` : undefined);
  const site = address ? new URL(address) : null;
  if (
    site &&
    (site.protocol !== "https:" ||
      site.href !== site.origin + site.pathname ||
      !/^\/([a-zA-Z0-9_.-]+\/)*$/.test(site.pathname))
  )
    throw Error(
      "Usa una URL HTTPS en SITE_URL con barra final y sin parámetros",
    );
  const url = site?.href;
  return {
    define: {
      "import.meta.env.RELEASES": JSON.stringify(
        Boolean(process.env.TMDB_READ_TOKEN),
      ),
    },
    base: site?.pathname ?? "/",
    plugins: [
      react(),
      {
        name: "cinephiles-seo",
        transformIndexHtml(html) {
          return url
            ? html
                .replaceAll(
                  `content="${site?.pathname}portada.jpg"`,
                  `content="${url}portada.jpg"`,
                )
                .replace(
                  "</head>",
                  `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"></head>`,
                )
            : html;
        },
        generateBundle() {
          this.emitFile({
            type: "asset",
            fileName: "robots.txt",
            source:
              "User-agent: *\nAllow: /\n" +
              (url ? "Sitemap: " + url + "sitemap.xml\n" : ""),
          });
          if (url)
            this.emitFile({
              type: "asset",
              fileName: "sitemap.xml",
              source: `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}</loc></url></urlset>`,
            });
        },
      },
    ],
  };
});
