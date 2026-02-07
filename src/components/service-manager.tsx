"use client";

import { useEffect, useState } from "react";

type Service = {
  id: string;
  name: string;
  durationMin: number;
  priceCents: number;
  isActive: boolean;
};

export default function ServiceManager() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [durationMin, setDurationMin] = useState(60);
  const [priceCents, setPriceCents] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadServices = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/app/services");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load services");
      setServices(data.services || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load services");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      const res = await fetch("/api/app/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, durationMin, priceCents, isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create service");
      setName("");
      setDurationMin(60);
      setPriceCents(0);
      setIsActive(true);
      await loadServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create service");
    }
  };

  const handleToggle = async (service: Service) => {
    await fetch(`/api/app/services/${service.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !service.isActive }),
    });
    await loadServices();
  };

  const handleEdit = async (service: Service) => {
    const newName = window.prompt("Service name", service.name) ?? service.name;
    const durationInput = window.prompt(
      "Duration (minutes)",
      String(service.durationMin),
    );
    const priceInput = window.prompt("Price (cents)", String(service.priceCents));

    const newDuration = Number.isFinite(Number(durationInput))
      ? Number(durationInput)
      : service.durationMin;
    const newPrice = Number.isFinite(Number(priceInput))
      ? Number(priceInput)
      : service.priceCents;

    await fetch(`/api/app/services/${service.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        durationMin: newDuration,
        priceCents: newPrice,
      }),
    });

    await loadServices();
  };

  const handleDelete = async (service: Service) => {
    if (!window.confirm("Delete this service?")) return;
    await fetch(`/api/app/services/${service.id}`, { method: "DELETE" });
    await loadServices();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div>
          <h2 className="text-lg font-semibold text-slate-900">New service</h2>
          <p className="text-sm text-slate-500">
            Add a service customers can book.
          </p>
        </div>
        <label className="block text-sm font-medium text-slate-700">
          Name
          <input
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Duration (minutes)
          <input
            type="number"
            min={15}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
            value={durationMin}
            onChange={(event) => setDurationMin(Number(event.target.value))}
            required
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Price (cents)
          <input
            type="number"
            min={0}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
            value={priceCents}
            onChange={(event) => setPriceCents(Number(event.target.value))}
            required
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
          />
          Active
        </label>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
        >
          Add service
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Your services</h2>
            <p className="text-sm text-slate-500">
              Click edit to update duration and price.
            </p>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {loading && <p className="text-sm text-slate-500">Loading...</p>}
          {!loading && services.length === 0 && (
            <p className="text-sm text-slate-500">No services yet.</p>
          )}
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3"
            >
              <div>
                <p className="font-medium text-slate-900">{service.name}</p>
                <p className="text-xs text-slate-500">
                  {service.durationMin} min · ${service.priceCents / 100}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleToggle(service)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold"
                >
                  {service.isActive ? "Deactivate" : "Activate"}
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(service)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(service)}
                  className="rounded-full border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
