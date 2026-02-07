"use client";

import { SignedIn, SignedOut, SignInButton, UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";

export default function HeaderAuth({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  const { user } = useUser();
  const displayName =
    user?.fullName || user?.firstName || user?.username || "Account";

  return (
    <div className="flex items-center gap-3">
      <SignedOut>
        <SignInButton mode="modal">
          <button className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800">
            Sign in
          </button>
        </SignInButton>
      </SignedOut>

      <SignedIn>
        <Link
          href={href}
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
        >
          {displayName}
        </Link>

        <div className="rounded-full border border-slate-200 bg-white px-2 py-1 shadow-sm">
          <UserButton />
        </div>
      </SignedIn>
    </div>
  );
}
