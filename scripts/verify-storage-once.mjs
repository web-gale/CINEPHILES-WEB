// Control de despliegue. No habilita el diagnóstico web en producción.
// El script de Redis escribe, comprueba y elimina dos claves aleatorias.
import { checkRedis } from "../server/check-redis.mjs";
if (process.env.VERCEL_ENV !== "production")
  throw Error("Este control corresponde al despliegue de producción.");
const result = await checkRedis(process.env);
if (!result.ok)
  throw Error("Revisá las variables de Upstash y los permisos de escritura en Production.");
console.log(result.message);
