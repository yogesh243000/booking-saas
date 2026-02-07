"use client";

import { useEffect, useState } from "react";

type Service = {
  id: string;
  name: string;
  durationMin: number;
  priceCents: number;
};

function todayLocal() {
  return new Date().toLocaleDateString("en-CA");
}

export default function PublicBooking({ slug }: { slug: string }) {
  const [services, setServices] = useState<Service[]>([]);
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState(todayLocal());
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [status, setStatus] = useState<"idle" | "success">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadServices = async () => {
      const res = await fetch(`/api/public/${slug}/services`);
      const data = await res.json();
      if (res.ok) {
        setServices(data.services || []);
        if (data.services?.length) {
          setServiceId(data.services[0].id);
        }
      }
    };

    loadServices();
  }, [slug]);

  useEffect(() => {
    const loadSlots = async () => {
      if (!serviceId || !date) return;
      setLoadingSlots(true);
      setError(null);
      setSelectedSlot(null);
      try {
        const res = await fetch(
          `/api/public/${slug}/availability?serviceId=${serviceId}&date=${date}`,
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load slots");
        setSlots(data.slots || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load slots");
      } finally {
        setLoadingSlots(false);
      }
    };

    loadSlots();
  }, [slug, serviceId, date]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedSlot) {
      setError("Please select a time.");
      return;
    }

    setError(null);

    const res = await fetch(`/api/public/${slug}/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceId,
        customerName,
        customerEmail,
        customerPhone,
        notes,
        startTimeISO: selectedSlot,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to create booking");
      return;
    }

    setStatus("success");
  };

  if (status === "success") {
    return (
      <div className="min-h-screen bg-transparent px-6 py-16">
        <div className="mx-auto w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-900">
            Booking confirmed
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Thanks! We&apos;ll be in touch soon with your appointment details.
          </p>
          <button
            className="mt-6 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            onClick={() => {
              setStatus("idle");
              setCustomerName("");
              setCustomerEmail("");
              setCustomerPhone("");
              setNotes("");
            }}
          >
            Book another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent px-6 py-12">
      <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            {slug}
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-950">
            Book your appointment
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Pick a service, select a time, and we&apos;ll handle the rest.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Service
              <select
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
                value={serviceId}
                onChange={(event) => setServiceId(event.target.value)}
                disabled={services.length === 0}
              >
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} · ${service.priceCents / 100}
                  </option>
                ))}
              </select>
            </label>
            {services.length === 0 && (
              <p className="text-sm text-rose-600">
                No services are available to book yet.
              </p>
            )}
            <label className="block text-sm font-medium text-slate-700">
              Date
              <input
                type="date"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </label>
            <div>
              <p className="text-sm font-medium text-slate-700">Time</p>
              {loadingSlots && (
                <p className="mt-2 text-sm text-slate-500">Loading slots...</p>
              )}
              {!loadingSlots && slots.length === 0 && (
                <p className="mt-2 text-sm text-slate-500">
                  No slots available.
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                {slots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`rounded-full border px-3 py-2 text-xs font-semibold shadow-sm ${
                      selectedSlot === slot
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {new Date(slot).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </button>
                ))}
              </div>
            </div>
            <label className="block text-sm font-medium text-slate-700">
              Name
              <input
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Email
              <input
                type="email"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
                value={customerEmail}
                onChange={(event) => setCustomerEmail(event.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Phone
              <input
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Notes
              <textarea
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </label>
            {error && <p className="text-sm text-rose-600">{error}</p>}
            <button
              type="submit"
              className="w-full rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
              disabled={services.length === 0}
            >
              Request booking
            </button>
          </form>
        </div>

        <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">How it works</h2>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <p>Select a service and pick a time that suits you.</p>
            <p>We&apos;ll confirm your booking and send reminder emails.</p>
            <p>Need to reschedule? Just reply to your confirmation email.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
