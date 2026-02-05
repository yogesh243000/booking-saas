import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { addMinutes, generateSlots, overlaps } from "@/lib/slots";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const { searchParams } = new URL(request.url);
  const serviceId = searchParams.get("serviceId");
  const date = searchParams.get("date");

  if (!serviceId || !date) {
    return NextResponse.json(
      { error: "serviceId and date are required" },
      { status: 400 },
    );
  }

  const business = await prisma.business.findUnique({
    where: { slug },
    include: { settings: true },
  });

  if (!business) {
    return NextResponse.json({ error: "Business not found" }, { status: 404 });
  }

  const service = await prisma.service.findFirst({
    where: { id: serviceId, businessId: business.id, isActive: true },
  });

  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const settings = business.settings ?? {
    openTime: "09:00",
    closeTime: "17:00",
    workDays: "MON,TUE,WED,THU,FRI",
  };

  const workDays = settings.workDays.split(",");
  const weekday = new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
  });
  const isWorkingDay = workDays.includes(weekday.toUpperCase());

  if (!isWorkingDay) {
    return NextResponse.json({ slots: [] });
  }

  const slots = generateSlots({
    date,
    openTime: settings.openTime,
    closeTime: settings.closeTime,
    durationMin: service.durationMin,
  });

  const dayStart = new Date(`${date}T00:00:00`);
  const dayEnd = addMinutes(dayStart, 24 * 60);

  const existingBookings = await prisma.booking.findMany({
    where: {
      businessId: business.id,
      status: { not: "CANCELLED" },
      startTime: { lt: dayEnd },
      endTime: { gt: dayStart },
    },
  });

  const available = slots.filter((slotStart) => {
    const slotEnd = addMinutes(slotStart, service.durationMin);
    return !existingBookings.some((booking) =>
      overlaps(slotStart, slotEnd, booking.startTime, booking.endTime),
    );
  });

  return NextResponse.json({
    slots: available.map((slot) => slot.toISOString()),
  });
}
