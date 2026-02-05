import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserBusiness } from "@/lib/auth";

export async function GET(request: Request) {
  const business = await getUserBusiness();
  if (!business) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  const status = searchParams.get("status");

  const where: {
    businessId: string;
    startTime?: { gte: Date; lt: Date };
    status?: string;
  } = { businessId: business.id };

  if (date) {
    const dayStart = new Date(`${date}T00:00:00`);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    where.startTime = { gte: dayStart, lt: dayEnd };
  }

  if (status && status !== "ALL") {
    where.status = status;
  }

  const bookings = await prisma.booking.findMany({
    where,
    include: { service: true },
    orderBy: { startTime: "asc" },
  });

  return NextResponse.json({ bookings });
}
