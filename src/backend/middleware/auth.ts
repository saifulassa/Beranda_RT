import { verify } from "hono/jwt";
import { getCookie } from "hono/cookie";

const JWT_SECRET = process.env.JWT_SECRET || "beranda-rt-secret-change-in-production";

export async function authMiddleware(c: any, next: any) {
  const token = getCookie(c, "token");
  if (!token) return c.json({ error: "Unauthorized" }, 401);

  try {
    const payload = await verify(token, JWT_SECRET, "HS256");
    c.set("adminId", payload.sub);
    c.set("adminRole", payload.role);
    await next();
  } catch {
    return c.json({ error: "Invalid or expired token" }, 401);
  }
}

export function roleGuard(...roles: string[]) {
  return async (c: any, next: any) => {
    const role = c.get("adminRole") as string;
    if (!roles.includes(role)) {
      return c.json({ error: "Forbidden" }, 403);
    }
    await next();
  };
}
