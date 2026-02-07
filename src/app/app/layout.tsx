import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AppShell from "@/components/app-shell";
import prisma from "@/lib/prisma";
import { ensureBusinessForUser, getDbUser } from "@/lib/auth";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }

  const auth = await getDbUser();
  if (!auth) {
    redirect("/sign-in");
  }

  let membership = await prisma.membership.findFirst({
    where: { userId: auth.dbUser.id },
  });

  if (!membership) {
    await ensureBusinessForUser();
    membership = await prisma.membership.findFirst({
      where: { userId: auth.dbUser.id },
    });
  }

  const role = membership?.role ?? "OWNER";

  return <AppShell role={role}>{children}</AppShell>;
}
