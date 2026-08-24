import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Mic } from "lucide-react";

export default function InterviewCoachPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Interview Coach"
        description="Generate interview prep for any application and practice with a mock interviewer."
      />
      <EmptyState
        icon={<Mic className="h-6 w-6" />}
        title="Interview Coach is coming in V2"
        description="V1 focuses on the job search foundation. Interview prep is available on each application's detail page via AI Actions."
      />
    </div>
  );
}
