import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { addMinutes } from "@/lib/slots";

const resend = new Resend(process.env.RESEND_API_KEY);

const bookingSchema = z.object({
  serviceId: z.string().min(1),
  customerName: z.string().min(1),
  customerEmail: z.string().email().optional().or(z.literal("")),
  customerPhone: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
  startTimeISO: z.string().datetime(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const body = await request.json().catch(() => null);
  const parsed = bookingSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const data = parsed.data;
  const business = await prisma.business.findUnique({
    where: { slug },
  });

  if (!business) {
    return NextResponse.json({ error: "Business not found" }, { status: 404 });
  }

  const service = await prisma.service.findFirst({
    where: { id: data.serviceId, businessId: business.id, isActive: true },
  });

  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const startTime = new Date(data.startTimeISO);
  const endTime = addMinutes(startTime, service.durationMin);

  const overlapping = await prisma.booking.findFirst({
    where: {
      businessId: business.id,
      status: { not: "CANCELLED" },
      startTime: { lt: endTime },
      endTime: { gt: startTime },
    },
  });

  if (overlapping) {
    return NextResponse.json(
      { error: "Selected time is no longer available" },
      { status: 409 },
    );
  }

  const booking = await prisma.booking.create({
    data: {
      businessId: business.id,
      serviceId: service.id,
      customerName: data.customerName,
      customerEmail: data.customerEmail || null,
      customerPhone: data.customerPhone || null,
      notes: data.notes || null,
      startTime,
      endTime,
      status: "PENDING",
    },
  });

  if (booking.customerEmail && process.env.FROM_EMAIL) {
    try {
      const formatted = booking.startTime.toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      });
      await resend.emails.send({
        from: process.env.FROM_EMAIL,
        to: booking.customerEmail,
        subject: `Booking request received: ${service.name}`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <p>Hi ${booking.customerName},</p>
            <p>We received your booking request for <strong>${service.name}</strong> with ${business.name}.</p>
            <p><strong>When:</strong> ${formatted}</p>
            <p>We will confirm your appointment shortly.</p>
          </div>
        `,
      });
    } catch (error) {
      console.error("Failed to send confirmation email", error);
    }
  }

  return NextResponse.json({ bookingId: booking.id });
}
