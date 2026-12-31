import { checkRedis } from "../server/check-redis.mjs";
import { createHmac, randomUUID } from "node:crypto";
import { redis } from "../server/redis.mjs";
import { enqueue, posts } from "../server/wall.mjs";

function field(value, min, max) {
  if (typeof value !== "string") return null;
  const text = value.trim().replace(/\s+/gu, " ");
  if (
    text.length < min ||
    text.length > max ||
    /https?:|www\.|[\u0000-\u001f\u007f\u202A-\u202E\u2066-\u2069]/iu.test(text)
  )
    return null;
  return text;
}
export async function wall(req, res, env) {
  res.setHeader("Cache-Control", "private, no-store");
  if (!["POST", "GET"].includes(req.method)) return res.status(405).end();
  if (req.method === "GET" && req.query?.estado === "1") {
    if (env.VERCEL_ENV !== "preview") return res.status(404).end();
    const status = await checkRedis(env);
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.status(status.ok ? 200 : 503).end(status.message);
  }
  const command = redis(env);
  if (!command) return res.status(503).end();
  try {
    if (req.method === "GET") return res.status(200).json(await posts(command));
    if (req.headers["content-type"]?.split(";")[0] !== "application/json")
      return res.status(415).end();
    const ip = req.headers["x-real-ip"];
    if (!ip || req.headers.origin !== "https://" + req.headers.host)
      return res.status(403).end();
    const title = field(req.body?.title, 1, 90),
      alias = field(req.body?.alias, 1, 32),
      opinion = field(req.body?.opinion, 10, 500),
      spoiler = req.body?.spoiler;
    if (!title || !alias || !opinion || typeof spoiler !== "boolean")
      return res.status(400).end();
    const visitor = createHmac("sha256", env.UPSTASH_REDIS_REST_TOKEN)
      .update("wall|" + ip)
      .digest("hex");
    const result = await enqueue(
      command,
      { id: randomUUID(), title, alias, opinion, spoiler },
      visitor,
    );
    return res.status(result === 1 ? 202 : result === 0 ? 429 : 503).end();
  } catch {
    return res.status(503).end();
  }
}
export default function handler(req, res) {
  return wall(req, res, process.env);
}
