import { cookies } from "next/headers";

const COOKIE_KEY = "guestUserId";

export async function getOrCreateGuestUserId() {
  const cookieStore = await cookies();
  const existing = cookieStore.get(COOKIE_KEY)?.value;
  if (existing) return existing;
  const id = `guest_${crypto.randomUUID()}`;
  cookieStore.set(COOKIE_KEY, id, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365, // 1 year
  });
  return id;
}

export async function getGuestUserId(): Promise<string | undefined> {
  const c = await cookies();
  return c.get(COOKIE_KEY)?.value;
}
