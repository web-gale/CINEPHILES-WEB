// Un único conjunto de claves por cola para que la revisión y el traslado sean atómicos.
const queue = "cine:{wall}:pending";
const published = "cine:{wall}:published";
export function enqueue(command, post, visitor) {
  return command(
    "EVAL",
    `
 if redis.call('LLEN',KEYS[1])>=300 then return -1 end
 if not redis.call('SET',KEYS[2],'1','EX',300,'NX') then return 0 end
 redis.call('LPUSH',KEYS[1],ARGV[1])
 return 1`,
    2,
    queue,
    "cine:{wall}:visitor:" + visitor,
    JSON.stringify(post),
  );
}
export async function posts(command, moderating = false) {
  const entries = await command(
    "LRANGE",
    moderating ? queue : published,
    0,
    moderating ? 299 : 49,
  );
  return entries.map((v) => JSON.parse(v));
}
export async function review(command, action, id) {
  if (
    !["aprobar", "rechazar", "retirar"].includes(action) ||
    !/^[\da-f-]{36}$/.test(id)
  )
    throw Error("Acción o ID inválido");
  return command(
    "EVAL",
    `
 local items=redis.call('LRANGE',KEYS[1],0,-1)
 for _,v in ipairs(items) do
  if cjson.decode(v).id==ARGV[1] then
   redis.call('LREM',KEYS[1],1,v)
   if ARGV[2]=='aprobar' then
    redis.call('LPUSH',KEYS[2],v)
    redis.call('LTRIM',KEYS[2],0,49)
   end
   return 1
  end
 end
 return 0`,
    2,
    action === "retirar" ? published : queue,
    published,
    id,
    action,
  );
}
