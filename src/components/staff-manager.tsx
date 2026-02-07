"use client";

import { useEffect, useState } from "react";

type StaffMember = {
  id: string;
  role: "OWNER" | "STAFF";
  user: {
    id: string;
    name: string | null;
    email: string;
  };
};

export default function StaffManager() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadStaff = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/app/staff");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load staff");
      setStaff(data.staff || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load staff");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleInvite = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/app/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name: name || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add staff");
      setEmail("");
      setName("");
      setSuccess("Staff member added.");
      await loadStaff();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add staff");
    }
  };

  const handleRemove = async (member: StaffMember) => {
    if (!window.confirm(`Remove ${member.user.email}?`)) return;
    await fetch(`/api/app/staff/${member.id}`, { method: "DELETE" });
    await loadStaff();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <form
        onSubmit={handleInvite}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Add staff</h2>
          <p className="text-sm text-slate-500">
            Staff can confirm, cancel, and refund bookings.
          </p>
        </div>
        <label className="block text-sm font-medium text-slate-700">
          Email
          <input
            type="email"
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Name (optional)
          <input
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        {success && <p className="text-sm text-emerald-600">{success}</p>}
        <button
          type="submit"
          className="w-full rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
        >
          Add staff member
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Team members</h2>
          <p className="text-sm text-slate-500">
            Owners have full access. Staff can manage bookings.
          </p>
        </div>
        <div className="mt-4 space-y-3">
          {loading && <p className="text-sm text-slate-500">Loading...</p>}
          {!loading && staff.length === 0 && (
            <p className="text-sm text-slate-500">No team members yet.</p>
          )}
          {staff.map((member) => (
            <div
              key={member.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3"
            >
              <div>
                <p className="font-medium text-slate-900">
                  {member.user.name || member.user.email}
                </p>
                <p className="text-xs text-slate-500">
                  {member.user.email} · {member.role}
                </p>
              </div>
              <div className="flex gap-2">
                {member.role !== "OWNER" && (
                  <button
                    type="button"
                    onClick={() => handleRemove(member)}
                    className="rounded-full border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-600"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
