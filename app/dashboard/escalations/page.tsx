import { prisma } from "@/lib/db";
import EscalationDrawer from "@/components/EscalationDrawer";

export default async function EscalationsPage() {
  const orgId = ""; // from context
  const items = await prisma.escalation.findMany({
    where: { organizationId: orgId, status: { in: ["OPEN","IN_PROGRESS"]}},
    orderBy: { createdAt: "desc" },
    include: { }
  });

  return (
    <div className="space-y-3">
      {items.map(i => <EscalationDrawer key={i.id} item={i} />)}
    </div>
  );
}
