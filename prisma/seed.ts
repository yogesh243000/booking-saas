import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const business = await prisma.business.upsert({
    where: { slug: "luxe-clean" },
    update: {
      name: "Luxe Clean",
      timezone: "Australia/Sydney",
    },
    create: {
      name: "Luxe Clean",
      slug: "luxe-clean",
      timezone: "Australia/Sydney",
      settings: {
        create: {
          workDays: "MON,TUE,WED,THU,FRI",
          openTime: "09:00",
          closeTime: "17:00",
          reminder24h: true,
          reminder2h: true,
        },
      },
      services: {
        create: [
          {
            name: "Basic Clean",
            durationMin: 120,
            priceCents: 12000,
            isActive: true,
          },
          {
            name: "Deep Clean",
            durationMin: 240,
            priceCents: 22000,
            isActive: true,
          },
        ],
      },
    },
  });

  await prisma.businessSettings.upsert({
    where: { businessId: business.id },
    update: {
      workDays: "MON,TUE,WED,THU,FRI",
      openTime: "09:00",
      closeTime: "17:00",
      reminder24h: true,
      reminder2h: true,
    },
    create: {
      businessId: business.id,
      workDays: "MON,TUE,WED,THU,FRI",
      openTime: "09:00",
      closeTime: "17:00",
      reminder24h: true,
      reminder2h: true,
    },
  });

  const existing = await prisma.service.findMany({
    where: { businessId: business.id },
  });

  if (existing.length === 0) {
    await prisma.service.createMany({
      data: [
        {
          businessId: business.id,
          name: "Basic Clean",
          durationMin: 120,
          priceCents: 12000,
          isActive: true,
        },
        {
          businessId: business.id,
          name: "Deep Clean",
          durationMin: 240,
          priceCents: 22000,
          isActive: true,
        },
      ],
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
