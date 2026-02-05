import BookingManager from "@/components/booking-manager";
import { ensureBusinessForUser } from "@/lib/auth";

export default async function BookingsPage() {
  const business = await ensureBusinessForUser();

  if (!business) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-lg font-semibold">Bookings</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to manage bookings.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Bookings</h1>
        <p className="text-sm text-slate-500">
          Review and confirm upcoming appointments.
        </p>
      </div>
      <BookingManager />
    </div>
  );
}
