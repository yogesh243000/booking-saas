import { NextResponse } from "next/server";
import { Resend } from "resend";
import prisma from "@/lib/prisma";

const resend = new Resend(process.env.RESEND_API_KEY);

function buildWindow(hoursFromNow: number, windowHours: number) {
  const now = Date.now();
  const windowStart = new Date(now + (hoursFromNow - windowHours) * 60 * 60 * 1000);
  const windowEnd = new Date(now + (hoursFromNow + windowHours) * 60 * 60 * 1000);
  return { windowStart, windowEnd };
}

async function sendReminder(
  booking: {
    id: string;
    customerEmail: string | null;
    customerName: string;
    startTime: Date;
    business: { name: string; timezone: string };
    service: { name: string };
  },
  hoursLabel: string,
) {
  if (!booking.customerEmail) return false;
  const fromEmail = process.env.FROM_EMAIL;
  if (!fromEmail) return false;

  const formatted = booking.startTime.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  await resend.emails.send({
    from: fromEmail,
    to: booking.customerEmail,
    subject: `Reminder: ${booking.service.name} in ${hoursLabel}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <p>Hi ${booking.customerName},</p>
        <p>This is a reminder for your ${booking.service.name} booking with ${booking.business.name}.</p>
        <p><strong>When:</strong> ${formatted}</p>
        <p>We look forward to seeing you.</p>
      </div>
    `,
  });

  return true;
}

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { windowStart: window24Start, windowEnd: window24End } = buildWindow(
    24,
    0.5,
  );
  const { windowStart: window2Start, windowEnd: window2End } = buildWindow(2, 0.5);

  const bookings24h = await prisma.booking.findMany({
    where: {
      startTime: { gte: window24Start, lt: window24End },
      reminder24hSent: false,
      status: { in: ["PENDING", "CONFIRMED"] },
      customerEmail: { not: null },
      business: {
        settings: {
          reminder24h: true,
        },
      },
    },
    include: { business: true, service: true },
  });

  const bookings2h = await prisma.booking.findMany({
    where: {
      startTime: { gte: window2Start, lt: window2End },
      reminder2hSent: false,
      status: { in: ["PENDING", "CONFIRMED"] },
      customerEmail: { not: null },
      business: {
        settings: {
          reminder2h: true,
        },
      },
    },
    include: { business: true, service: true },
  });

  let sent24h = 0;
  for (const booking of bookings24h) {
    try {
      const sent = await sendReminder(booking, "24 hours");
      if (sent) {
        await prisma.booking.update({
          where: { id: booking.id },
          data: { reminder24hSent: true },
        });
        sent24h += 1;
      }
    } catch (error) {
      console.error("Failed to send 24h reminder", error);
    }
  }

  let sent2h = 0;
  for (const booking of bookings2h) {
    try {
      const sent = await sendReminder(booking, "2 hours");
      if (sent) {
        await prisma.booking.update({
          where: { id: booking.id },
          data: { reminder2hSent: true },
        });
        sent2h += 1;
      }
    } catch (error) {
      console.error("Failed to send 2h reminder", error);
    }
  }

  return NextResponse.json({ ok: true, sent24h, sent2h });
}
