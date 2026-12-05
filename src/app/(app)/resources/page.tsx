import type { Metadata } from "next";

import {
  ResourceLibrary,
  type ResourceRow,
} from "@/components/resources/resource-library";
import { PageHeader } from "@/components/ui/primitives";
import { requireSession } from "@/lib/auth-server";
import { getResourceStats, listResources } from "@/server/services/resources";

export const metadata: Metadata = { title: "Resources" };

export default async function ResourcesPage() {
  const session = await requireSession();
  const [resources, stats] = await Promise.all([
    listResources(session.user.id),
    getResourceStats(session.user.id),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Bibliothek"
        title="Resources"
        description="A curated shelf for books, courses, podcasts, PDFs and notes. Bookmark what matters, mark what you finished, and keep the collection honest."
      />
      <ResourceLibrary
        initialResources={resources as ResourceRow[]}
        initialStats={stats}
      />
    </div>
  );
}
