import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { deleteSession } from "@/lib/db";
import { sessionCookieName } from "@/lib/session";

export async function POST() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(sessionCookieName)?.value;

  if (sessionId) {
    await deleteSession(sessionId);
  }

  cookieStore.delete(sessionCookieName);
  return NextResponse.json({ ok: true });
}
