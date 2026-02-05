import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getDbUser } from "@/lib/auth";

export async function GET() {
  const auth = await getDbUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookings = await prisma.booking.findMany({
    where: { customerEmail: auth.dbUser.email },
    include: { service: true, business: true },
    orderBy: { startTime: "desc" },
  });

  return NextResponse.json({ bookings });
}
