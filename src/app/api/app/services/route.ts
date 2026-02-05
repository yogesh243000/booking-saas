import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getUserBusiness } from "@/lib/auth";

const createSchema = z.object({
  name: z.string().min(2),
  durationMin: z.number().int().min(15),
  priceCents: z.number().int().min(0),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const business = await getUserBusiness();
  if (!business) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const services = await prisma.service.findMany({
    where: { businessId: business.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ services });
}

export async function POST(request: Request) {
  const business = await getUserBusiness();
  if (!business) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const service = await prisma.service.create({
    data: {
      businessId: business.id,
      name: parsed.data.name,
      durationMin: parsed.data.durationMin,
      priceCents: parsed.data.priceCents,
      isActive: parsed.data.isActive ?? true,
    },
  });

  return NextResponse.json({ service });
}
