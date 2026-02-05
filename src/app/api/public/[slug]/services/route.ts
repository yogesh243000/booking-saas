import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const business = await prisma.business.findUnique({
    where: { slug },
    include: { services: true },
  });

  if (!business) {
    return NextResponse.json({ error: "Business not found" }, { status: 404 });
  }

  const services = business.services.filter((service) => service.isActive);

  return NextResponse.json({ services });
}
