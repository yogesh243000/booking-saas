import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getDbUser, getUserBusiness } from "@/lib/auth";

const createSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).optional(),
});

export async function GET() {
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

  const staff = await prisma.membership.findMany({
    where: { businessId: business.id },
    include: { user: true },
    orderBy: { role: "asc" },
  });

  return NextResponse.json({ staff });
}

export async function POST(request: Request) {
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

  if (!membership || membership.role !== "OWNER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name: parsed.data.name ?? undefined,
    },
    create: {
      email,
      name: parsed.data.name ?? undefined,
    },
  });

  const existing = await prisma.membership.findUnique({
    where: { userId_businessId: { userId: user.id, businessId: business.id } },
  });

  if (existing) {
    return NextResponse.json({ error: "Already a member" }, { status: 409 });
  }

  const staffMembership = await prisma.membership.create({
    data: {
      userId: user.id,
      businessId: business.id,
      role: "STAFF",
    },
    include: { user: true },
  });

  return NextResponse.json({ staff: staffMembership });
}
