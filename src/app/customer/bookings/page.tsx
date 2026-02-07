import prisma from "@/lib/prisma";
import { getDbUser } from "@/lib/auth";

export default async function CustomerBookingsPage() {
  const auth = await getDbUser();

  if (!auth) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-lg font-semibold">My Bookings</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to view your bookings.
        </p>
      </div>
    );
  }

  const bookings = await prisma.booking.findMany({
    where: {
      customerEmail: auth.dbUser.email,
    },
    include: { service: true, business: true },
    orderBy: { startTime: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">My Bookings</h1>
        <p className="text-sm text-slate-500">
          All of your recent appointments.
        </p>
      </div>

      <div className="space-y-3">
        {bookings.length === 0 && (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
            No bookings found.
          </p>
        )}
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div>
              <p className="font-medium text-slate-900">
                {booking.service.name} · {booking.business.name}
              </p>
              <p className="text-xs text-slate-500">
                {booking.startTime.toLocaleString()} · {booking.status}
                {booking.refunded ? " · Refunded" : ""}
              </p>
            </div>
            <div className="text-xs text-slate-500">
              {booking.customerEmail || ""}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
