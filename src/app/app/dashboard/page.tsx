import prisma from "@/lib/prisma";
import { ensureBusinessForUser } from "@/lib/auth";

export default async function DashboardPage() {
  const business = await ensureBusinessForUser();

  if (!business) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-lg font-semibold">Overview</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to view your overview.
        </p>
      </div>
    );
  }

  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

  const [todayCount, upcomingCount] = await Promise.all([
    prisma.booking.count({
      where: {
        businessId: business.id,
        startTime: { gte: startOfDay, lt: endOfDay },
        status: { not: "CANCELLED" },
      },
    }),
    prisma.booking.count({
      where: {
        businessId: business.id,
        startTime: { gte: now },
        status: { not: "CANCELLED" },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Overview</h1>
        <p className="text-sm text-slate-500">
          Business: {business.name} · /{business.slug}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Bookings today</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            {todayCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Upcoming bookings</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            {upcomingCount}
          </p>
        </div>
      </div>
    </div>
  );
}
