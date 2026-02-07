import { currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { makeUniqueSlug, slugify } from "@/lib/slug";

export async function getDbUser() {
  const user = await currentUser();
  if (!user) return null;

  const primaryEmail =
    user.emailAddresses.find(
      (email) => email.id === user.primaryEmailAddressId,
    )?.emailAddress ?? user.emailAddresses[0]?.emailAddress;

  if (!primaryEmail) return null;

  const dbUser = await prisma.user.upsert({
    where: { email: primaryEmail },
    update: {
      name: user.fullName ?? user.firstName ?? undefined,
    },
    create: {
      email: primaryEmail,
      name: user.fullName ?? user.firstName ?? undefined,
    },
  });

  return { clerkUser: user, dbUser };
}

export async function getUserBusiness() {
  const auth = await getDbUser();
  if (!auth) return null;

  const membership = await prisma.membership.findFirst({
    where: { userId: auth.dbUser.id },
    include: { business: { include: { settings: true } } },
  });

  return membership?.business ?? null;
}

export async function getUserMembership() {
  const auth = await getDbUser();
  if (!auth) return null;

  const membership = await prisma.membership.findFirst({
    where: { userId: auth.dbUser.id },
    include: { business: { include: { settings: true } } },
  });

  if (!membership) return null;

  return {
    membership,
    business: membership.business,
  };
}

export async function ensureBusinessForUser() {
  const auth = await getDbUser();
  if (!auth) return null;

  const existing = await prisma.membership.findFirst({
    where: { userId: auth.dbUser.id },
    include: { business: { include: { settings: true } } },
  });

  if (existing?.business) return existing.business;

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

  return business;
}
