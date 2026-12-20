import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { PaperOmsWorkspace } from "@/components/PaperOmsWorkspace";
import type { PyqPaper } from "@/types";

export const dynamic = "force-dynamic";

export default async function PaperWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const paperId = Number(id);
  if (!Number.isInteger(paperId) || paperId <= 0) notFound();

  const db = await getDb();
  const paper = await db.queryOne<PyqPaper>("SELECT * FROM pyq_papers WHERE id = ?", [paperId]);
  if (!paper) notFound();

  return (
    <AppShell user={user}>
      <PaperOmsWorkspace paper={paper} />
    </AppShell>
  );
}
