import { NextResponse } from "next/server";
import { createTrip, getDashboardData } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const data = await getDashboardData(user.id);
  return NextResponse.json(data.trips);
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json()) as {
    destination?: string;
    durationDays?: number;
    interests?: string;
    budget?: string;
  };

  if (!body.destination || !body.durationDays || !body.interests || !body.budget) {
    return NextResponse.json({ error: "Destination, duration, interests, and budget are required." }, { status: 400 });
  }

  await createTrip({
    userId: user.id,
    destination: body.destination.trim(),
    durationDays: Math.max(1, Math.min(10, body.durationDays)),
    interests: body.interests.trim(),
    budget: body.budget.trim(),
  });

  return NextResponse.json({ ok: true });
}
