export function errorHandler(err: any, c: any) {
  console.error(err);

  if (err.status === 429) {
    return c.json({ error: "Too many requests. Coba lagi nanti." }, 429);
  }

  if (err.status && err.status < 500) {
    return c.json({ error: err.message || "Bad request" }, err.status);
  }

  return c.json({ error: "Internal server error" }, 500);
}
