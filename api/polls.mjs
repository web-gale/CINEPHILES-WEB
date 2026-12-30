import { createHmac } from "node:crypto";
import program from "../src/data/program.json" with { type: "json" };
// Un solo comando atómico por voto. La huella caduca tras el cierre.
const vote = `
if redis.call("HSETNX",KEYS[1],ARGV[1],"1")==0 then return 0 end
redis.call("EXPIREAT",KEYS[1],ARGV[3])
redis.call("HINCRBY",KEYS[2],ARGV[2],1)
return 1`;
export async function poll(req, res, config, env, now = Date.now()) {
  res.setHeader("Cache-Control", "private, no-store");
  if (!["POST", "GET"].includes(req.method)) return res.status(405).end();
  const row = config.find((p) => p.id === req.query.id);
  if (!row) return res.status(404).end();
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = env;
  if (!url || !token) return res.status(503).end();
  const key = "cine:{" + row.id + "}";
  async function command(...args) {
    const r = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(4500),
    });
    const { result, error } = await r.json();
    if (!r.ok || error) throw Error("Redis");
    return result;
  }
  try {
    if (req.method === "POST") {
      if (!req.headers["content-type"]?.startsWith("application/json"))
        return res.status(415).end();
      if (
        req.headers.origin &&
        req.headers.origin !== "https://" + req.headers.host
      )
        return res.status(403).end();
      const i = req.body?.index,
        end = Date.parse(row.end);
      if (!(now >= Date.parse(row.start) && now < end))
        return res.status(410).end();
      if (!Number.isInteger(i) || !row.options[i]) return res.status(400).end();
      const ip = req.headers["x-real-ip"];
      if (!ip) return res.status(403).end();
      const id = createHmac("sha256", token)
        .update(row.id + "|" + ip)
        .digest("hex");
      if (
        !(await command(
          "EVAL",
          vote,
          2,
          key + ":seen",
          key,
          id,
          String(i),
          Math.ceil(end / 1000) + 3600,
        ))
      )
        return res.status(409).end();
    }
    const counts = await command(
      "HMGET",
      key,
      ...row.options.map((_, i) => String(i)),
    );
    return res.status(200).json(counts.map(Number));
  } catch {
    return res.status(503).end();
  }
}
export default function handler(req, res) {
  return poll(req, res, program.polls, process.env);
}
