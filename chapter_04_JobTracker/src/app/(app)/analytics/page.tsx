import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { BarChart3 } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Application analytics, QA market insights, and personal career insights."
      />
      <EmptyState
        icon={<BarChart3 className="h-6 w-6" />}
        title="Analytics is coming in V2.5"
        description="V1 gives you the funnel and readiness on the dashboard — deeper analytics arrive in a later phase."
      />
    </div>
  );
}
