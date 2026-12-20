import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { ArchiveClient } from "@/components/ArchiveClient";

export default async function ArchivePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <ArchiveClient />
    </AppShell>
  );
}
