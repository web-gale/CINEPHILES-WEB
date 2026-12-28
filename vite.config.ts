import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const address = loadEnv(mode, process.cwd(), "SITE_").SITE_URL;
  const site = address ? new URL(address) : null;
  if (site && (site.protocol !== "https:" || site.href !== site.origin + "/"))
    throw Error("Usa el origen HTTPS del sitio en SITE_URL");
  const url = site?.href;
  return {
    plugins: [
      react(),
      {
        name: "cinephiles-seo",
        transformIndexHtml(html) {
          return url
            ? html
                .replace(
                  'content="/portada.jpg"',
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
