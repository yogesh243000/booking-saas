import ServiceManager from "@/components/service-manager";
import { ensureBusinessForUser, getDbUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

export default async function ServicesPage() {
  const business = await ensureBusinessForUser();

  if (!business) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-lg font-semibold">Services</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to manage services.
        </p>
      </div>
    );
  }

  const auth = await getDbUser();
  const membership = auth
    ? await prisma.membership.findFirst({
        where: { userId: auth.dbUser.id, businessId: business.id },
      })
    : null;

  if (membership?.role === "STAFF") {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-lg font-semibold">Services</h1>
        <p className="mt-2 text-sm text-slate-600">
          You need owner access to manage services.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Services</h1>
        <p className="text-sm text-slate-500">
          Manage what customers can book.
        </p>
      </div>
      <ServiceManager />
    </div>
  );
}
