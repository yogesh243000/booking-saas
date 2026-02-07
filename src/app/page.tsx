import Image from "next/image";
import Link from "next/link";
import { currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { getDbUser } from "@/lib/auth";
import HeaderAuth from "@/components/header-auth";

export default async function Home() {
  const user = await currentUser();
  const isSignedIn = Boolean(user);
  const displayName = user?.fullName || user?.firstName || user?.username || "User";
  let dashboardHref = "/customer";
  let dashboardLabel = "Continue";
  let roleLabel = "Customer";

  if (isSignedIn) {
    const auth = await getDbUser();
    if (auth) {
      const membership = await prisma.membership.findFirst({
        where: { userId: auth.dbUser.id },
      });
      if (membership) {
        dashboardHref = "/app/dashboard";
        dashboardLabel = "Continue";
        roleLabel = "Staff";
        if (membership.role === "OWNER") {
          roleLabel = "Owner";
        }
      }
    }
  }

  return (
    <div className="min-h-screen bg-transparent text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Image src="/pnh.png" alt="Booking + Reminders" width={180} height={64} />
          </div>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 lg:flex">
            <Link href="#features" className="hover:text-slate-900">
              Features
            </Link>
            <Link href="#how-it-works" className="hover:text-slate-900">
              How it works
            </Link>
            <Link href="/luxe-clean/book" className="hover:text-slate-900">
              Demo booking page
            </Link>
          </nav>
          <HeaderAuth href={dashboardHref} label={dashboardLabel} />
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl gap-12 px-6 pb-20 pt-12 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="flex flex-col gap-6">
          <span className="w-fit rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
            Enterprise-ready MVP
          </span>
          <h1 className="text-4xl font-semibold leading-tight text-slate-950 sm:text-5xl">
            Booking and reminders built for service teams.
          </h1>
          <p className="text-lg text-slate-600">
            Offer a public booking page, manage services, and keep customers
            updated with automated email reminders.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {!isSignedIn && (
              <Link
                href="/sign-up"
                className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
              >
                Create your business
              </Link>
            )}
            <Link
              href="/luxe-clean/book"
              className="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50"
            >
              View demo booking page
            </Link>
          </div>
          <div className="grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs font-semibold uppercase text-slate-400">
                Fast setup
              </div>
              <div className="mt-2 text-base font-semibold text-slate-900">
                Launch in minutes
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Create services, share your booking link, and accept
                appointments.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs font-semibold uppercase text-slate-400">
                Automated
              </div>
              <div className="mt-2 text-base font-semibold text-slate-900">
                Reminders that reduce no-shows
              </div>
              <p className="mt-1 text-sm text-slate-500">
                24h + 2h emails are sent automatically with Resend.
              </p>
            </div>
          </div>
        </section>

        <section
          id="features"
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-slate-900">
            What you get
          </h2>
          <div className="mt-4 grid gap-4 text-sm text-slate-700">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              Public booking pages per business slug
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              Service management with pricing and duration
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              Booking management with confirmation + cancellation
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              Automated reminder emails at 24h and 2h
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              Staff access for booking confirmation and refunds
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              Customer portal with booking history
            </div>
          </div>
        </section>
      </main>

      <section
        id="how-it-works"
        className="mx-auto w-full max-w-6xl px-6 pb-20"
      >
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-900">
            How it works
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <div className="text-xs font-semibold uppercase text-slate-400">
                Step 1
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-900">
                Add services
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Set duration, price, and availability in your workspace.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <div className="text-xs font-semibold uppercase text-slate-400">
                Step 2
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-900">
                Share your link
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Customers book from your public page.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <div className="text-xs font-semibold uppercase text-slate-400">
                Step 3
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-900">
                Confirm + remind
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Staff confirms and customers get reminders automatically.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
