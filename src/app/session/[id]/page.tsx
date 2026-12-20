import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { SessionRunner } from "@/components/SessionRunner";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const sessionId = Number(id);

  return (
    <AppShell user={user}>
      <SessionRunner sessionId={sessionId} />
    </AppShell>
  );
}
