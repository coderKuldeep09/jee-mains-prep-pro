import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { SessionBuilder } from "@/components/SessionBuilder";

export default async function MockTestPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <SessionBuilder mode="MOCK" />
    </AppShell>
  );
}
