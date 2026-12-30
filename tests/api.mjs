import { test } from "node:test";
import assert from "node:assert/strict";
import { poll } from "../api/polls.mjs";
import releases, { weekly } from "../api/releases.mjs";
function response() {
  return {
    setHeader() {},
    status(code) {
      this.code = code;
      return this;
    },
    end() {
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
