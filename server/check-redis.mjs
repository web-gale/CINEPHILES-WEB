import { randomUUID } from "node:crypto";
import { redis } from "./redis.mjs";

// La prueba está aislada del recuento y de ambas colas de moderación.
// La caducidad también limpia los datos ante una interrupción del script.
const check = `
if redis.call("EXISTS", KEYS[1], KEYS[2]) ~= 0 then return 0 end
redis.call("HINCRBY", KEYS[1], "sample", 1)
redis.call("EXPIRE", KEYS[1], 30)
redis.call("LPUSH", KEYS[2], "sample")
redis.call("EXPIRE", KEYS[2], 30)
local vote = redis.call("HMGET", KEYS[1], "sample")
local post = redis.call("LRANGE", KEYS[2], 0, 0)
redis.call("DEL", KEYS[1], KEYS[2])
if vote[1] == "1" and post[1] == "sample" then return 1 end
return 0`;

export async function checkRedis(env) {
  const command = redis(env);
  if (!command)
    return {
      ok: false,
      message:
        "Falta la URL o el token REST de Upstash. Revisá las variables de Preview y volvé a desplegar.",
    };
  const url = env.UPSTASH_REDIS_REST_URL.trim();
  if (!/^https:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(url))
    return {
      ok: false,
      message:
        "Usá la URL REST de Upstash que empieza con https:// y termina en el dominio.",
    };
  try {
    const key = "cine:{prueba-" + randomUUID() + "}:";
    const result = await command(
      "EVAL",
      check,
      2,
      key + "premios",
      key + "muro",
    );
    if (result === 1)
      return {
        ok: true,
        message:
          "Redis conectado. Lectura y escritura verificadas para los premios y el muro.",
      };
  } catch {
    // Nunca se devuelve al navegador un error sin filtrar del proveedor.
  }
  return {
    ok: false,
    message:
      "No pudimos verificar Redis. Confirmá que la base esté activa y que el token REST permita lectura y escritura.",
  };
}
