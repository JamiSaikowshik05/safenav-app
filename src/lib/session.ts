import { cookies } from "next/headers";
import { getUserFromSession } from "@/lib/db";

export const sessionCookieName = "safenav_session";

export async function getSessionUser() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(sessionCookieName)?.value;
  return getUserFromSession(sessionId);
}
