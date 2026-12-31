import { redis } from "../server/redis.mjs";
import { posts, review } from "../server/wall.mjs";
const command = redis(process.env);
if (!command)
  throw Error(
    "Configurá las dos variables privadas de Upstash en la terminal de administración.",
  );
const [action = "pendientes", id] = process.argv.slice(2);
if (action === "pendientes" || action === "publicadas") {
  for (const post of await posts(command, action === "pendientes"))
    console.log(JSON.stringify(post));
} else
  console.log(
    (await review(command, action, id))
      ? "Listo."
      : "No se encontró la recomendación.",
  );
