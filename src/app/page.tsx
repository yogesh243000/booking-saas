import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <div className="text-lg font-semibold">Booking + Reminders</div>
        <div className="flex items-center gap-3">
          <Link
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-300"
            href="/sign-in"
          >
            Sign in
          </Link>
          <Link
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            href="/sign-up"
          >
            Get started
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl gap-12 px-6 pb-16 pt-10 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="flex flex-col gap-6">
          <span className="w-fit rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
            MVP SaaS
          </span>
          <h1 className="text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
            Booking and reminders built for salons and cleaning teams.
          </h1>
          <p className="text-lg text-slate-600">
            Offer a public booking page, manage services, and keep customers
            updated with automated email reminders.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/sign-up"
              className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Create your business
            </Link>
            <Link
              href="/luxe-clean/book"
              className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:border-slate-300"
            >
              View demo booking page
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            What you get
          </h2>
          <div className="mt-4 grid gap-4 text-sm text-slate-700">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              Public booking pages per business slug
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              Service management with pricing and duration
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              Booking dashboard with confirmation + cancellation
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              Automated reminder emails at 24h and 2h
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
