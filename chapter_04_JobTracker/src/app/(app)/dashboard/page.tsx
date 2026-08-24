import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { QuoteBanner } from "@/components/dashboard/quote-banner";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { ApplicationFunnel } from "@/components/dashboard/application-funnel";
import { ReadinessGauge } from "@/components/dashboard/readiness-gauge";
import { ActionCenter } from "@/components/dashboard/action-center";
import { getApplications } from "@/lib/repositories/applications";
import { getSkills } from "@/lib/repositories/skills";
import { computeReadiness } from "@/lib/readiness";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [applications, skills] = await Promise.all([getApplications(), getSkills()]);

  const counts: Partial<Record<string, number>> = {};
  for (const app of applications) {
    counts[app.stage] = (counts[app.stage] ?? 0) + 1;
  }

  const interviews = applications.filter((a) => a.stage === "INTERVIEW").length;
  const offers = applications.filter((a) => a.stage === "OFFER" || a.stage === "ACCEPTED").length;
  const avgMatch = applications.length
    ? Math.round(applications.reduce((sum, a) => sum + (a.matchScore ?? 0), 0) / applications.length)
    : 0;

  const readiness = computeReadiness(
    skills.map((s) => ({ name: s.name, level: s.level, category: s.category, years: s.years }))
  );

  return (
    <div className="space-y-6">
      <QuoteBanner />

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Applications" value={applications.length} icon="briefcase" href="/applications" hint={`${counts.APPLIED ?? 0} active this month`} />
        <KpiCard label="Interviews" value={interviews} icon="mic" href="/applications" hint="across all stages" accent="info" />
        <KpiCard label="Offers" value={offers} icon="badge" href="/applications" hint="incl. accepted" accent="success" />
        <KpiCard label="Avg Match" value={avgMatch} icon="target" href="/job-analyzer" hint="vs saved jobs" accent="warning" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Application funnel */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Application Funnel</CardTitle>
            <CardDescription>Wishlist → Accepted</CardDescription>
          </CardHeader>
          <CardContent>
            <ApplicationFunnel counts={counts} />
          </CardContent>
        </Card>

        {/* Action center */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Action Center</CardTitle>
            <CardDescription>Things that need you today</CardDescription>
          </CardHeader>
          <CardContent>
            <ActionCenter applications={applications} />
          </CardContent>
        </Card>
      </div>

      {/* QA Readiness */}
      <Card>
        <CardHeader>
          <CardTitle>QA Readiness</CardTitle>
          <CardDescription>Your skill profile, scored against senior SDET expectations</CardDescription>
        </CardHeader>
        <CardContent>
          <ReadinessGauge score={readiness.score} breakdown={readiness.breakdown} why={readiness.why} />
        </CardContent>
      </Card>
    </div>
  );
}
