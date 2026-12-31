// Prueba opcional con Redis y redis-cli reales. No se conecta a una base existente.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { once } from "node:events";
import { wall } from "../api/wall.mjs";
import { ballots, poll } from "../api/polls.mjs";
import { posts, review } from "../server/wall.mjs";

test("Redis aislado · diagnóstico, gala, moderación y retiro", async (t) => {
  if (
    ["redis-server", "redis-cli"].some(
      (bin) => spawnSync(bin, ["--version"]).status !== 0,
    )
  )
    return t.skip("Requiere redis-server y redis-cli");
  const root = mkdtempSync(join(tmpdir(), "cine-redis-"));
  const socket = join(root, "redis.sock");
  const instance = spawn(
    "redis-server",
    [
      "--port",
      "0",
      "--unixsocket",
      socket,
      "--unixsocketperm",
      "700",
      "--save",
      "",
      "--appendonly",
      "no",
    ],
    { cwd: root },
  );
  t.after(async () => {
    if (instance.exitCode === null && instance.pid) {
      const done = once(instance, "exit");
      instance.kill("SIGTERM");
      await done;
    }
    rmSync(root, { recursive: true, force: true });
  });
  await once(instance, "spawn");
  const command = (...args) =>
    JSON.parse(
      execFileSync("redis-cli", ["-s", socket, "--json", ...args.map(String)], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      }),
    );
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      if (command("PING") === "PONG") break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  }
  const env = {
    VERCEL_ENV: "preview",
    UPSTASH_REDIS_REST_URL: "https://redis.example.invalid",
    UPSTASH_REDIS_REST_TOKEN: "prueba-local",
  };
  // Solo se sustituye el transporte REST de Upstash. Redis ejecuta todos los comandos.
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(url, env.UPSTASH_REDIS_REST_URL);
    const result = command(...JSON.parse(opts.body));
    return Response.json({ result });
  });
  const response = () => ({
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
      return this.end(body);
    },
  });
  const headers = {
    host: "cine.example",
    origin: "https://cine.example",
    "x-real-ip": "192.0.2.8",
    "content-type": "application/json",
  };
  assert.equal(
    await wall({ method: "GET", query: { estado: "1" } }, response(), env),
    200,
  );
  assert.equal(command("DBSIZE"), 0);
  const now = new Date(),
    rows = ballots(now);
  const vote = {
    headers,
    method: "POST",
    query: { id: rows[4].id },
    body: { index: 2 },
  };
  const counted = response();
  assert.equal(await poll(vote, counted, rows, env, now.getTime()), 200);
  assert.deepEqual(counted.body, [0, 0, 1, 0]);
  assert.equal(await poll(vote, response(), rows, env, now.getTime()), 409);
  const submission = {
    headers,
    method: "POST",
    body: {
      alias: "Luz",
      title: "Una película",
      opinion: "Me encantó el final.",
      spoiler: true,
    },
  };
  assert.equal(await wall(submission, response(), env), 202);
  assert.equal(await wall(submission, response(), env), 429);
  assert.deepEqual(await posts(command), []);
  const [post] = await posts(command, true);
  assert.equal(await review(command, "aprobar", post.id), 1);
  assert.deepEqual(await posts(command, true), []);
  const visible = response();
  assert.equal(await wall({ method: "GET" }, visible, env), 200);
  assert.deepEqual(visible.body, [post]);
  assert.equal(await review(command, "retirar", post.id), 1);
  assert.deepEqual(await posts(command), []);
});
