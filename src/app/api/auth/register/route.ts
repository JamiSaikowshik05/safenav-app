import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSession, createUser, getUserByEmail } from "@/lib/db";
import { sessionCookieName } from "@/lib/session";

export async function POST(request: Request) {
  const body = (await request.json()) as { fullName?: string; email?: string; password?: string };

  if (!body.fullName || !body.email || !body.password) {
    return NextResponse.json({ error: "Full name, email, and password are required." }, { status: 400 });
  }

  if (body.password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }

  if (await getUserByEmail(body.email.toLowerCase())) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const user = await createUser({
    fullName: body.fullName,
    email: body.email,
    password: body.password,
  });

  if (!user) {
    return NextResponse.json({ error: "Could not create account." }, { status: 500 });
  }

  const sessionId = await createSession(user.id);
  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json({
    ok: true,
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
    },
  });
}
