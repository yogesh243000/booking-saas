import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getDbUser, getUserBusiness } from "@/lib/auth";

const updateSchema = z.object({
  status: z.enum(["CONFIRMED", "CANCELLED"]).optional(),
  refunded: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const business = await getUserBusiness();
  if (!business) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const auth = await getDbUser();
  const membership = auth
    ? await prisma.membership.findFirst({
        where: { userId: auth.dbUser.id, businessId: business.id },
      })
    : null;

  if (!membership) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (parsed.data.refunded && parsed.data.status !== "CANCELLED") {
    const existing = await prisma.booking.findFirst({
      where: { id, businessId: business.id },
      select: { status: true },
    });
    if (existing?.status !== "CANCELLED") {
      return NextResponse.json(
        { error: "Refunds can only be marked after cancellation." },
        { status: 400 },
      );
    }
  }

  const result = await prisma.booking.updateMany({
    where: { id, businessId: business.id },
    data: {
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.refunded !== undefined
        ? { refunded: parsed.data.refunded }
        : {}),
    },
  });

  if (result.count === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
