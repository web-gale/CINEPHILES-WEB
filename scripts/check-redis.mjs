// Ejecutar solo en la Preview o contra una base privada de pruebas.
// La única escritura utiliza claves aleatorias que se eliminan en la misma operación.
import { checkRedis } from "../server/check-redis.mjs";
import { ballots, poll } from "../api/polls.mjs";
import { wall } from "../api/wall.mjs";

if (process.env.VERCEL_ENV === "production")
  throw Error("Elegí el entorno de Preview para esta comprobación.");

const status = await checkRedis(process.env);
if (!status.ok) throw Error(status.message);
console.log(status.message);

function response() {
  return {
    setHeader() {},
    status(code) {
      this.code = code;
      return this;
    },
    end() {
      throw Error("El servicio del Club respondió con HTTP " + this.code);
    },
    json(data) {
      if (this.code !== 200 || !Array.isArray(data)) this.end();
      return data;
    },
  };
}

const now = new Date();
const active = ballots(now).filter(
  (row) =>
    Date.parse(row.start) <= now.getTime() &&
    now.getTime() < Date.parse(row.end),
);
if (!active.length) throw Error("No hay una edición activa de los premios.");
for (const row of active) {
  const counts = await poll(
    { method: "GET", query: { id: row.id } },
    response(),
    active,
    process.env,
    now.getTime(),
  );
  if (
    counts.length !== row.options.length ||
    counts.some((n) => !Number.isSafeInteger(n) || n < 0)
  )
    throw Error("No se pudo leer el recuento de la gala.");
}
console.log("Categorías de la gala verificadas", active.length);
await wall({ method: "GET", query: {} }, response(), process.env);
console.log("Lectura del muro verificada.");
