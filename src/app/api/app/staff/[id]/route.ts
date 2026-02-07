import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getDbUser, getUserBusiness } from "@/lib/auth";

export async function DELETE(
  _request: Request,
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

  if (!membership || membership.role !== "OWNER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const target = await prisma.membership.findFirst({
    where: { id, businessId: business.id },
  });

  if (!target) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (target.role === "OWNER") {
    return NextResponse.json({ error: "Cannot remove owner" }, { status: 400 });
  }

  await prisma.membership.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
