import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getDbUser } from "@/lib/auth";
import { makeUniqueSlug, slugify } from "@/lib/slug";

const createSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
});

export async function GET() {
  const auth = await getDbUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const membership = await prisma.membership.findFirst({
    where: { userId: auth.dbUser.id },
    include: { business: { include: { settings: true } } },
  });

  if (membership?.business) {
    return NextResponse.json({ business: membership.business });
  }

  const baseName = auth.dbUser.name?.trim() || "My Business";
  const baseSlug = slugify(baseName) || "my-business";
  let slug = baseSlug;
  const taken = await prisma.business.findUnique({ where: { slug } });
  if (taken) {
    slug = makeUniqueSlug(baseSlug);
  }

  const business = await prisma.business.create({
    data: {
      name: baseName,
      slug,
      settings: {
        create: {},
      },
      memberships: {
        create: {
          userId: auth.dbUser.id,
          role: "OWNER",
        },
      },
    },
    include: { settings: true },
  });

  return NextResponse.json({ business });
}

export async function POST(request: Request) {
  const auth = await getDbUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const existingMembership = await prisma.membership.findFirst({
    where: { userId: auth.dbUser.id },
  });

  if (existingMembership) {
    return NextResponse.json(
      { error: "Business already exists" },
      { status: 400 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const slug = slugify(parsed.data.slug);
  if (!slug) {
    return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
  }

  const existingSlug = await prisma.business.findUnique({ where: { slug } });
  if (existingSlug) {
    return NextResponse.json({ error: "Slug already taken" }, { status: 409 });
  }

  const business = await prisma.business.create({
    data: {
      name: parsed.data.name,
      slug,
      settings: { create: {} },
      memberships: {
        create: {
          userId: auth.dbUser.id,
          role: "OWNER",
        },
      },
    },
    include: { settings: true },
  });

  return NextResponse.json({ business });
}
