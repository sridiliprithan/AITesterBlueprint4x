import { PageHeader } from "@/components/shared/page-header";
import { AnalyzerForm } from "@/components/analyzer/analyzer-form";

export const dynamic = "force-dynamic";

export default function JobAnalyzerPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Analyzer"
        description="Paste any job description and get structured extraction, a match score, and the job's DNA — see exactly where you stand before you apply."
      />
      <AnalyzerForm />
    </div>
  );
}
