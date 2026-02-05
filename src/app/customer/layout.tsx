import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import CustomerShell from "@/components/customer-shell";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }

  return <CustomerShell>{children}</CustomerShell>;
}
