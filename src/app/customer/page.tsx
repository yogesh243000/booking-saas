import prisma from "@/lib/prisma";
import { getDbUser } from "@/lib/auth";
import CustomerServiceSearch from "@/components/customer-service-search";

export default async function CustomerDashboard() {
  const auth = await getDbUser();

  if (!auth) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-lg font-semibold">Overview</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to view your bookings.
        </p>
      </div>
    );
  }

  const now = new Date();
  const [upcoming, recent] = await Promise.all([
    prisma.booking.count({
      where: {
        customerEmail: auth.dbUser.email,
        startTime: { gte: now },
        status: { not: "CANCELLED" },
      },
    }),
    prisma.booking.findMany({
      where: {
        customerEmail: auth.dbUser.email,
        startTime: { gte: now },
        status: { not: "CANCELLED" },
      },
      include: { service: true, business: true },
      orderBy: { startTime: "asc" },
      take: 3,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Welcome, {auth.dbUser.name || auth.dbUser.email}
        </h1>
        <p className="text-sm text-slate-500">
          Manage your upcoming appointments.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Upcoming bookings</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            {upcoming}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Next appointments</p>
          <div className="mt-3 space-y-2 text-sm text-slate-700">
            {recent.length === 0 && <p>No upcoming bookings.</p>}
            {recent.map((booking) => (
              <div key={booking.id} className="rounded-2xl border border-slate-100 bg-slate-50 px-3 py-2">
                <div className="font-medium text-slate-900">
                  {booking.service.name} · {booking.business.name}
                </div>
                <div className="text-xs text-slate-500">
                  {booking.startTime.toLocaleString()}
                  {booking.refunded ? " · Refunded" : ""}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <CustomerServiceSearch />
    </div>
  );
}
