import { test } from "node:test";
import assert from "node:assert/strict";
import { poll } from "../api/polls.mjs";
import releases, { weekly } from "../api/releases.mjs";
import picks, { recommendations } from "../api/recommendations.mjs";
function response() {
  return {
    setHeader() {},
    status(code) {
      this.code = code;
      return this;
    },
    end(body) {
      this.body = body;
      return this.code;
    },
    json(body) {
      this.body = body;
      return this.code;
    },
  };
}
const config = [
  {
    id: "test",
    start: "2026-01-01T12:00:00-03:00",
    end: "2026-01-01T13:00:00-03:00",
    options: ["a", "b"],
  },
];
const env = {
  UPSTASH_REDIS_REST_URL: "https://example.invalid",
  UPSTASH_REDIS_REST_TOKEN: "test",
};
const req = {
  query: { id: "test" },
  method: "POST",
  headers: { "content-type": "application/json", "x-real-ip": "192.0.2.1" },
  body: { index: 1 },
};
const now = Date.parse(config[0].start);
test("Valida periodo, opción, identidad y credenciales antes de escribir", async () => {
  assert.equal(await poll(req, response(), config, env, now - 1), 410);
  assert.equal(await poll(req, response(), config, env, now + 3600000), 410);
  assert.equal(
    await poll({ ...req, body: { index: 3 } }, response(), config, env, now),
    400,
  );
  assert.equal(await poll(req, response(), config, {}, now), 503);
  assert.equal(
    await poll(
      { ...req, headers: { "content-type": "application/json" } },
      response(),
      config,
      env,
      now,
    ),
    403,
  );
});
test("El diagnóstico de TMDB en Preview distingue credenciales y disponibilidad sin revelar secretos", async (t) => {
  const initial = {
    TMDB_READ_TOKEN: process.env.TMDB_READ_TOKEN,
    VERCEL_ENV: process.env.VERCEL_ENV,
  };
  t.after(() => {
    for (const key of ["TMDB_READ_TOKEN", "VERCEL_ENV"]) {
      if (initial[key] === undefined) delete process.env[key];
      else process.env[key] = initial[key];
    }
  });
  process.env.VERCEL_ENV = "preview";
  delete process.env.TMDB_READ_TOKEN;
  const request = { method: "GET", query: { estado: "1" } };
  const check = async () => {
    const res = response();
    await releases(request, res);
    assert.doesNotMatch(JSON.stringify(res.body), /credencial-de-prueba/);
    return res;
  };
  let status = 401;
  let titles = [];
  const calls = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.headers.Authorization, "Bearer credencial-de-prueba");
    assert.ok(!url.includes("credencial-de-prueba"));
    if (status !== 200) return new Response("credencial-de-prueba", { status });
    return Response.json({
      results: url.includes("discover/tv") ? titles : [],
    });
  });
  assert.match((await check()).body, /Falta TMDB_READ_TOKEN/);
  assert.equal(calls.mock.callCount(), 0);
  process.env.TMDB_READ_TOKEN = "  Bearer credencial-de-prueba  ";
  assert.match((await check()).body, /rechazó el acceso/);
  status = 429;
  assert.match((await check()).body, /demasiadas consultas/);
  status = 200;
  assert.match((await check()).body, /no devolvió estrenos/);
  titles = [{ id: 7, name: "Serie de prueba", first_air_date: "2026-01-03" }];
  assert.match((await check()).body, /TMDB conectado.*un título/);
  const normal = response();
  await releases({ method: "GET" }, normal);
  assert.equal(normal.body[0].title, "Serie de prueba");
  process.env.VERCEL_ENV = "production";
  assert.deepEqual((await check()).body, normal.body);
});
test("Interpreta respuesta de Redis y rechaza repetición sin exponer IP", async (t) => {
  let writes = 0;
  t.mock.method(globalThis, "fetch", async (_, opts) => {
    const cmd = JSON.parse(opts.body);
    assert.ok(!opts.body.includes(req.headers["x-real-ip"]));
    return Response.json({
      result: cmd[0] === "EVAL" ? Number(writes++ === 0) : [null, "1"],
    });
  });
  const res = response();
  assert.equal(await poll(req, res, config, env, now), 200);
  assert.deepEqual(res.body, [0, 1]);
  assert.equal(await poll(req, res, config, env, now), 409);
});
test("TMDB solicita siete días, prioriza Paraguay y filtra tráilers", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    const query = new URL(url);
    assert.equal(query.searchParams.get("language"), "es-MX");
    if (url.includes("/discover/movie")) {
      assert.equal(query.searchParams.get("region"), "PY");
      assert.equal(query.searchParams.get("release_date.lte"), "2026-01-07");
      return Response.json({
        results: [{ id: 1, title: "test", vote_count: 0 }],
      });
    }
    if (url.includes("/discover/tv")) return Response.json({ results: [] });
    return Response.json({
      release_dates: {
        results: [
          {
            iso_3166_1: "PY",
            release_dates: [{ type: 3, release_date: "2026-01-02" }],
          },
        ],
      },
      videos: {
        results: [
          {
            site: "YouTube",
            type: "Trailer",
            key: "abcdefghijk",
            official: false,
          },
        ],
      },
    });
  });
  const [item] = await weekly("test", new Date(now));
  assert.equal(item.date, "2026-01-02");
  assert.equal(item.rating, null);
  assert.equal(item.trailer, null);
  assert.equal(item.region, "Paraguay");
  assert.equal(await releases(req, response()), 405);
});

const film = {
  id: 1,
  title: "Una película",
  overview: "Una historia",
  poster_path: "/foto.jpg",
  genre_ids: [18, 12],
  vote_count: 100,
  vote_average: 7.92,
  release_date: "2019-05-01",
};

test("La película cambia a medianoche de Asunción y prefiere el tráiler oficial en español", async (t) => {
  const video = { official: true, site: "YouTube", type: "Trailer" };
  const calls = t.mock.method(globalThis, "fetch", async (url) => {
    const { pathname, searchParams } = new URL(url);
    if (pathname.includes("/discover/")) return Response.json({ results: [] });
    const id = Number(pathname.split("/").pop());
    return Response.json({
      ...film,
      id,
      genre_ids: undefined,
      genres: [{ id: 18 }],
      runtime: 120,
      overview:
        searchParams.get("language") === "es-ES" ? "Sinopsis en español" : "",
      videos: {
        results: [
          { ...video, key: "abcdefghijk", iso_639_1: "en" },
          { ...video, key: "12345678901", iso_639_1: "es" },
        ],
      },
    });
  });
  const get = (instant) => recommendations("solo-prueba", new Date(instant));
  const a = await get("2026-05-04T03:00:00Z");
  const b = await get("2026-05-05T02:59:59Z");
  const c = await get("2026-05-05T03:00:00Z");
  assert.equal(b.day, "2026-05-04");
  assert.equal(c.day, "2026-05-05");
  assert.deepEqual(a.daily, b.daily);
  assert.notEqual(b.daily.tmdb, c.daily.tmdb);
  assert.equal(c.daily.summary, "Sinopsis en español");
  assert.equal(c.daily.runtime, 120);
  assert.equal(c.daily.rating, "7.9");
  assert.deepEqual(c.daily.genres, ["Drama"]);
  assert.equal(c.daily.trailer, "https://www.youtube.com/watch?v=12345678901");
  assert.doesNotMatch(JSON.stringify(c), /solo-prueba/);
  for (const call of calls.mock.calls) {
    const [url, opts] = call.arguments;
    assert.ok(!url.includes("solo-prueba"));
    assert.equal(opts.headers.Authorization, "Bearer solo-prueba");
  }
});

test("La ruleta agrupa cuatro formatos, deduplica y conserva las categorías disponibles", async (t) => {
  let failing = false;
  t.mock.method(globalThis, "fetch", async (url) => {
    const { pathname, searchParams } = new URL(url);
    const tv = pathname.endsWith("/tv");
    if (failing && !tv) return new Response("error", { status: 503 });
    if (!pathname.includes("/discover/")) return Response.json(film);
    const lang = searchParams.get("with_original_language") || "en";
    const genres = lang === "ja" ? [16] : film.genre_ids;
    const item = {
      ...film,
      id: lang === "ja" ? 2 : lang === "ko" ? 3 : 1,
      original_language: lang,
      genre_ids: genres,
      ...(tv
        ? {
            origin_country: [lang === "ko" ? "KR" : "JP"],
            name: "Serie",
            title: undefined,
            first_air_date: film.release_date,
            release_date: undefined,
          }
        : {}),
    };
    return Response.json({
      results: [
        item,
        item,
        { ...item, id: 90, adult: true },
        { ...item, id: 91, poster_path: null },
        { ...item, id: 92, release_date: "2099-01-01" },
        { ...item, id: 93, overview: "" },
      ],
    });
  });
  const all = await recommendations("test", new Date(now));
  assert.deepEqual(
    all.roulette.map((v) => v.type),
    ["Películas", "Series", "Anime", "K-dramas", "Anime"],
  );
  assert.deepEqual(all.roulette[0].genres, ["Drama", "Aventura"]);
  assert.equal(all.roulette[1].tmdb, "https://www.themoviedb.org/tv/1");
  failing = true;
  const partial = await recommendations("test", new Date(now));
  assert.equal(partial.daily, null);
  assert.deepEqual(
    partial.roulette.map((v) => v.type),
    ["Series", "Anime", "K-dramas"],
  );
  assert.equal(await picks(req, response()), 405);
});
