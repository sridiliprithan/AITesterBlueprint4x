import { PageHeader } from "@/components/shared/page-header";
import { CareerCoachClient } from "@/components/coach/career-coach-client";

export const dynamic = "force-dynamic";

export default function CareerCoachPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Career Coach"
        description="Ask anything about your job search — the coach has your skill profile and application context."
      />
      <CareerCoachClient />
    </div>
  );
}
