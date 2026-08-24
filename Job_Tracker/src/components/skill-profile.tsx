"use client";

import { CheckCircle2 } from "lucide-react";
import { ViewHeader } from "@/components/app-shell";
import { SKILL_GROUPS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function SkillProfile({
  userSkills,
  toggleSkill,
}: {
  userSkills: string[];
  toggleSkill: (skill: string) => void;
}) {
  return (
    <div className="view flex max-w-[1180px] flex-col gap-5">
      <ViewHeader
        eyebrow="Your baseline"
        title="Skill profile"
        subtitle="Select what you can genuinely speak to. This drives every skill-gap check."
      />
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-3.5 flex items-center justify-between">
          <h3 className="m-0 font-[var(--font-display)] text-[15px]">Skills</h3>
          <span className="font-mono text-[11.5px] text-[var(--text-faint)]">{userSkills.length} selected</span>
        </div>
        {Object.entries(SKILL_GROUPS).map(([group, skills]) => (
          <div key={group} className="mb-4">
            <div className="mb-2 text-[12px] font-semibold text-[var(--text-dim)]">{group}</div>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s) => (
                <button
                  key={s}
                  onClick={() => toggleSkill(s)}
                  className={cn(
                    "flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] text-[var(--text-dim)]",
                    userSkills.includes(s) && "border-[var(--brand)] bg-[var(--brand-dim)] text-[var(--brand)]"
                  )}
                >
                  {userSkills.includes(s) && <CheckCircle2 size={12} />} {s}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
