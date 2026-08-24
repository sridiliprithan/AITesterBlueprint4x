import { Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { ApplicationsClient } from "@/components/applications/applications-client";
import { getApplications } from "@/lib/repositories/applications";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage() {
  const applications = await getApplications();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Applications"
        description="Track every application from wishlist to offer — drag cards between stages."
        actions={
          <ApplicationsClient applications={applications} trigger={
            <span className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              <Plus className="h-4 w-4" /> Add application
            </span>
          } />
        }
      />
      <ApplicationsClient applications={applications} />
    </div>
  );
}
