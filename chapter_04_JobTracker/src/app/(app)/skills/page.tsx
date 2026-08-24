import { PageHeader } from "@/components/shared/page-header";
import { SkillMatrix } from "@/components/skills/skill-matrix";
import { getSkills } from "@/lib/repositories/skills";
import { computeReadiness } from "@/lib/readiness";

export const dynamic = "force-dynamic";

export default async function SkillsPage() {
  const skills = await getSkills();
  const readiness = computeReadiness(
    skills.map((s) => ({ name: s.name, level: s.level, category: s.category, years: s.years }))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="QA Skills"
        description={`Your skill profile across ${skills.length} skills — readiness ${readiness.score}/100. Level dots update your readiness instantly.`}
      />
      <SkillMatrix skills={skills} />
    </div>
  );
}
