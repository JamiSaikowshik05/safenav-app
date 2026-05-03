import { NextResponse } from "next/server";
import { getDashboardData } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const data = await getDashboardData(user.id);
  return NextResponse.json({
    user,
    ...data,
  });
}
