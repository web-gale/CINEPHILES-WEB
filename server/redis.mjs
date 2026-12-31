export function redis(env) {
  const url = env.UPSTASH_REDIS_REST_URL?.trim(),
    token = env.UPSTASH_REDIS_REST_TOKEN?.trim().replace(/^Bearer\s+/i, "");
  if (!token || !url) return null;
  return async function command(...args) {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(4500),
    });
    const data = await response.json();
    if (!response.ok || data.error) throw Error("Redis");
    return data.result;
  };
}
