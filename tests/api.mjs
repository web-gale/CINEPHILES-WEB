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
import { cinema } from "../api/cinema.mjs";
import { ballots } from "../api/polls.mjs";
import { wall } from "../api/wall.mjs";
import { review } from "../server/wall.mjs";
import { birthday } from "../server/birthdays.mjs";

async function screen(query) {
  const res = response();
  await cinema({ method: "GET", query }, res, "clave-de-prueba", new Date(now));
  assert.doesNotMatch(JSON.stringify(res.body || ""), /clave-de-prueba/);
  return res;
}
test("Ficha y disponibilidad por país sin filtrar enlaces arbitrarios ni credenciales", async (t) => {
  let calls = 0;
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    calls++;
    assert.equal(opts.headers.Authorization, "Bearer clave-de-prueba");
    const path = new URL(url).pathname;
    if (path.endsWith("/watch/providers"))
      return Response.json({
        results: {
          CA: {
            link: "https://www.themoviedb.org/movie/1/watch?locale=CA",
            rent: [{ provider_name: "X" }, { provider_name: "X" }],
          },
          US: { link: "javascript:alert(1)", free: [{ provider_name: "Z" }] },
          PY: { flatrate: [{ provider_name: "Y" }] },
          DE: { buy: [{ provider_name: "B" }] },
        },
      });
    return Response.json({
      ...film,
      credits: {
        cast: [{ name: "Artista", id: 42 }],
        crew: [{ name: "Director", id: 3, job: "Director" }],
      },
      similar: {
        results: [
          { ...film, id: 4 },
          { ...film, adult: true, id: 5 },
        ],
      },
    });
  });
  for (const ref of [
    "movie/1/videos",
    "movie/0",
    "person/..",
    "tv/8?api_key=a",
    ["movie/1"],
  ])
    assert.equal((await screen({ view: "detail", ref })).code, 400);
  assert.equal(calls, 0);
  const { body: data } = await screen({ view: "detail", ref: "movie/1" });
  assert.deepEqual(data.markets.CA.options.rent, ["X"]);
  assert.equal(data.markets.US.link, null);
  assert.equal(data.markets.DE, undefined);
  assert.deepEqual(data.markets.PY.options.flatrate, ["Y"]);
  assert.equal(data.directors[0].ref, "person/3");
  assert.equal(data.cast[0].title, "Artista");
  assert.equal(data.related.length, 1);
});
test("Tendencias, búsquedas, calendario y efemérides separan personas, títulos y fechas", async (t) => {
  const actor = { id: 44, name: "Actor", media_type: "person" };
  const movie = { ...film, media_type: "movie" };
  t.mock.method(globalThis, "fetch", async (url) => {
    const { pathname, searchParams } = new URL(url);
    if (pathname.endsWith("discover/movie")) {
      const date = searchParams.get("primary_release_date.gte");
      return Response.json({
        results: [
          { ...film, release_date: date },
          { ...film, id: 2, release_date: "2030-03-05" },
        ],
      });
    }
    if (pathname.endsWith("person/44"))
      return Response.json({
        ...actor,
        birthday: "1998-01-01",
        combined_credits: {
          cast: [movie],
          crew: [{ ...movie, job: "Director" }],
        },
      });
    return Response.json({
      results: [
        actor,
        ...Array.from({ length: 15 }, (_, i) => ({ ...movie, id: i + 1 })),
      ],
    });
  });
  const week = (await screen({ view: "week" })).body;
  assert.equal(week.items.length, 10);
  assert.equal(week.items[0].ref, "movie/1");
  const search = await screen({ view: "search", q: "prueba" });
  assert.equal(search.body.items[0].ref, "person/44");
  assert.equal((await screen({ view: "search", q: "a" })).code, 400);
  const actorSheet = (await screen({ view: "detail", ref: "person/44" })).body;
  assert.equal(actorSheet.related.length, 1);
  const calendar = (await screen({ view: "calendar" })).body;
  assert.equal(calendar.items.length, 1);
  assert.equal(calendar.items[0].date, "2026-01-02");
  const anniversaries = (await screen({ view: "history" })).body;
  assert.equal(anniversaries.birthdays[0].title, actor.name);
  assert.equal(anniversaries.items[0].date, "2021-01-01");
  assert.equal(
    await birthday(
      async (path) =>
        path === "search/person"
          ? { results: [actor] }
          : { ...actor, birthday: "2000-02-01" },
      "2026-02-29",
    ),
    null,
  );
});
test("La gala mensual usa la fecha de Asunción y permite consultar la edición anterior", () => {
  const rows = ballots(new Date("2026-02-01T02:59:59Z"));
  assert.equal(rows.length, 8);
  assert.equal(rows[0].id, "gala-2025-12-film");
  assert.equal(rows[4].id, "gala-2026-01-film");
  assert.equal(rows[4].end, "2026-02-01T03:00:00.000Z");
  assert.equal(ballots(new Date(rows[4].end))[0].id, rows[4].id);
});
test("El muro exige moderación, rechaza suplantación de origen y separa la cola privada", async (t) => {
  const headers = {
    ...req.headers,
    host: "cine.example",
    origin: "https://cine.example",
  };
  const message = {
    method: "POST",
    headers,
    body: {
      alias: "Sol",
      title: "La visita",
      opinion: "La historia es increíble",
      spoiler: true,
    },
  };
  const commands = [];
  let queued;
  t.mock.method(globalThis, "fetch", async (_, init) => {
    const command = JSON.parse(init.body);
    commands.push(command);
    assert.ok(!init.body.includes(headers["x-real-ip"]));
    if (command[0] === "LRANGE") return Response.json({ result: [] });
    queued = JSON.parse(command.at(-1));
    return Response.json({ result: commands.length === 1 ? 1 : 0 });
  });
  assert.equal(await wall(message, response(), {}), 503);
  assert.equal(
    await wall(
      { ...message, headers: { ...headers, origin: "https://otro.example" } },
      response(),
      env,
    ),
    403,
  );
  assert.equal(
    await wall(
      {
        ...message,
        body: { ...message.body, opinion: "https://otro.example" },
      },
      response(),
      env,
    ),
    400,
  );
  assert.equal(commands.length, 0);
  assert.equal(await wall(message, response(), env), 202);
  assert.equal(queued.spoiler, true);
  assert.equal(await wall(message, response(), env), 429);
  const read = response();
  await wall({ method: "GET" }, read, env);
  assert.deepEqual(read.body, []);
  assert.match(commands[0][3], /pending/);
  assert.match(commands[2][1], /published/);
  const moderate = (...args) => commands.push(args);
  await review(moderate, "aprobar", queued.id);
  assert.match(commands.at(-1)[3], /pending/);
  assert.match(commands.at(-1)[4], /published/);
  await assert.rejects(review(moderate, "borrar", queued.id));
});

test("Club selecciona películas ya estrenadas con póster, género y sinopsis sin repetir título", async (t) => {
  let allowPopular = true;
  const calls = t.mock.method(globalThis, "fetch", async (url) => {
    const search = new URL(url).searchParams;
    if (search.get("sort_by") === "popularity.desc") {
      if (!allowPopular) return new Response("", { status: 503 });
      return Response.json({
        results: [
          film,
          { ...film, id: 2, title: "Mañana", release_date: "2050-01-01" },
          { ...film, id: 3, title: "Solo adultos", adult: true },
          { ...film, id: 4, title: "Sin foto", poster_path: null },
          { ...film, id: 5, title: "Otra serie", media_type: "tv" },
          { ...film, id: 6, title: "Sinopsis vacía", overview: "" },
        ],
      });
    }
    return Response.json({
      results: [
        { ...film, id: 7, title: "Un clásico", backdrop_path: "/fondo.jpg" },
        { ...film, id: 8, title: film.title.toUpperCase() },
        film,
      ],
    });
  });
  const { body } = await screen({ view: "club" });
  assert.deepEqual(
    body.items.map((it) => it.ref),
    ["movie/1", "movie/7"],
  );
  assert.deepEqual(body.items[0].genres, ["Drama", "Aventura"]);
  assert.equal(
    body.items[1].backdrop,
    "https://image.tmdb.org/t/p/w1280/fondo.jpg",
  );
  assert.equal(body.items[0].summary, film.overview);
  assert.equal(calls.mock.callCount(), 2);
  for (const {
    arguments: [url],
  } of calls.mock.calls) {
    const q = new URL(url);
    assert.equal(q.pathname, "/3/discover/movie");
    assert.equal(q.searchParams.get("primary_release_date.lte"), "2026-01-01");
    assert.equal(q.searchParams.get("include_adult"), "false");
  }
  allowPopular = false;
  assert.equal((await screen({ view: "club" })).body.items[0].ref, "movie/7");
});
test("El diagnóstico de Redis es exclusivo de Preview y no publica credenciales", async (t) => {
  const check = { method: "GET", query: { estado: "1" } };
  const staging = { ...env, VERCEL_ENV: "preview" };
  let ok = false;
  const calls = t.mock.method(globalThis, "fetch", async (_, opts) => {
    const args = JSON.parse(opts.body);
    assert.equal(args[0], "EVAL");
    assert.match(args[3], /^cine:\{prueba-/);
    return ok
      ? Response.json({ result: 1 })
      : Response.json({ error: "Token privado de prueba" }, { status: 401 });
  });
  assert.equal(
    await wall(check, response(), { ...env, VERCEL_ENV: "production" }),
    404,
  );
  assert.equal(await wall(check, response(), { VERCEL_ENV: "preview" }), 503);
  assert.equal(
    await wall(check, response(), {
      ...staging,
      UPSTASH_REDIS_REST_URL: "rediss://test",
    }),
    503,
  );
  assert.equal(calls.mock.callCount(), 0);
  const denied = response();
  assert.equal(await wall(check, denied, staging), 503);
  assert.doesNotMatch(denied.body, /Token privado|example.invalid/);
  ok = true;
  const res = response();
  assert.equal(await wall(check, res, staging), 200);
  assert.match(res.body, /Redis conectado/);
});
