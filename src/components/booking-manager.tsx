"use client";

import { useEffect, useState } from "react";

const statusOptions = ["ALL", "PENDING", "CONFIRMED", "CANCELLED"] as const;

type Booking = {
  id: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  startTime: string;
  endTime: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  refunded: boolean;
  service: { name: string };
};

function todayLocal() {
  return new Date().toLocaleDateString("en-CA");
}

export default function BookingManager() {
  const [date, setDate] = useState(todayLocal());
  const [status, setStatus] = useState<(typeof statusOptions)[number]>("ALL");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (date) params.set("date", date);
      if (status) params.set("status", status);
      const res = await fetch(`/api/app/bookings?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load bookings");
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, [date, status]);

  const updateStatus = async (bookingId: string, nextStatus: string) => {
    await fetch(`/api/app/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    await loadBookings();
  };

  const markRefunded = async (bookingId: string) => {
    await fetch(`/api/app/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refunded: true }),
    });
    await loadBookings();
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-slate-700">
          Date
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="ml-2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm shadow-sm"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Status
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as (typeof statusOptions)[number])
            }
            className="ml-2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm shadow-sm"
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}
      {loading && <p className="text-sm text-slate-500">Loading...</p>}
      {!loading && bookings.length === 0 && (
        <p className="text-sm text-slate-500">No bookings found.</p>
      )}

      <div className="space-y-3">
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3"
          >
            <div>
              <p className="font-medium text-slate-900">
                {booking.customerName} · {booking.service.name}
              </p>
              <p className="text-xs text-slate-500">
                {new Date(booking.startTime).toLocaleString()} · {booking.status}
                {booking.refunded ? " · Refunded" : ""}
              </p>
            </div>
            <div className="flex gap-2">
              {booking.status !== "CONFIRMED" && (
                <button
                  onClick={() => updateStatus(booking.id, "CONFIRMED")}
                  className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold text-emerald-700"
                >
                  Confirm
                </button>
              )}
              {booking.status !== "CANCELLED" && (
                <button
                  onClick={() => updateStatus(booking.id, "CANCELLED")}
                  className="rounded-full border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-700"
                >
                  Cancel
                </button>
              )}
              {booking.status === "CANCELLED" && !booking.refunded && (
                <button
                  onClick={() => markRefunded(booking.id)}
                  className="rounded-full border border-amber-200 bg-white px-3 py-1 text-xs font-semibold text-amber-700"
                >
                  Refund
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
