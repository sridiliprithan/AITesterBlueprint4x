import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Bug } from "lucide-react";

export default function BugLabPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Bug Lab"
        description="Practice writing world-class defect reports and get them scored."
      />
      <EmptyState
        icon={<Bug className="h-6 w-6" />}
        title="Bug Lab is coming in V2"
        description="V1 lays the foundation — bug report practice with AI evaluation arrives in the next phase."
      />
    </div>
  );
}
