"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { SKILL_CATEGORIES, CATEGORY_LABELS } from "@/types";
import { cn } from "@/lib/utils";
import type { Skill, SkillCategory } from "@prisma/client";

const LEVELS = [1, 2, 3, 4, 5];
const LEVEL_HINTS = ["Beginner", "Basic", "Working", "Advanced", "Expert"];

export function SkillMatrix({ skills }: { skills: Skill[] }) {
  const router = useRouter();
  const [category, setCategory] = useState<SkillCategory>("Automation");
  const [name, setName] = useState("");
  const [level, setLevel] = useState(3);

  const grouped = SKILL_CATEGORIES.map((cat) => ({
    category: cat,
    skills: skills.filter((s) => s.category === cat),
  }));

  async function addSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, name: name.trim(), level }),
      });
      if (!res.ok) throw new Error("Failed to add skill");
      toast.success("Skill added");
      setName("");
      router.refresh();
    } catch {
      toast.error("Failed to add skill");
    }
  }

  async function removeSkill(skillName: string) {
    try {
      const res = await fetch("/api/skills", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: skillName }),
      });
      if (!res.ok) throw new Error("Failed to remove skill");
      toast.success("Skill removed");
      router.refresh();
    } catch {
      toast.error("Failed to remove skill");
    }
  }

  async function changeLevel(skillName: string, newLevel: number) {
    try {
      await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: skills.find((s) => s.name === skillName)?.category,
          name: skillName,
          level: newLevel,
        }),
      });
      router.refresh();
    } catch {
      toast.error("Failed to update skill");
    }
  }

  return (
    <div className="space-y-6">
      {/* Add skill form */}
      <Card>
        <CardHeader>
          <CardTitle>Add a skill</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={addSkill} className="flex flex-wrap items-end gap-3">
            <div className="grid gap-1.5">
              <label className="text-xs text-muted-foreground">Category</label>
              <Select value={category} onValueChange={(v) => setCategory(v as SkillCategory)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SKILL_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <label className="text-xs text-muted-foreground">Skill name</label>
              <Input
                className="w-56"
                placeholder="e.g. Playwright"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <label className="text-xs text-muted-foreground">Level</label>
              <Select value={String(level)} onValueChange={(v) => setLevel(Number(v))}>
                <SelectTrigger className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEVELS.map((l) => (
                    <SelectItem key={l} value={String(l)}>
                      {l} — {LEVEL_HINTS[l - 1]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Category sections */}
      <div className="grid gap-6 md:grid-cols-2">
        {grouped.map(({ category, skills: catSkills }) => (
          <Card key={category}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">{CATEGORY_LABELS[category]}</CardTitle>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
                  {catSkills.length}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {catSkills.length === 0 ? (
                <p className="text-xs text-muted-foreground">No skills in this category yet.</p>
              ) : (
                catSkills.map((skill) => (
                  <div key={skill.id} className="group flex items-center gap-2">
                    <div className="flex-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{skill.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {LEVEL_HINTS[skill.level - 1]} · {skill.years > 0 ? `${skill.years}y` : "—"}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1">
                        <Progress value={(skill.level / 5) * 100} className="h-1.5 flex-1" />
                        <div className="flex gap-0.5">
                          {LEVELS.map((l) => (
                            <button
                              key={l}
                              onClick={() => changeLevel(skill.name, l)}
                              aria-label={`Set ${skill.name} to level ${l}`}
                              className={cn(
                                "h-2.5 w-2.5 rounded-full transition-colors",
                                l <= skill.level ? "bg-primary" : "bg-muted hover:bg-muted-foreground/30"
                              )}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={() => removeSkill(skill.name)}
                      aria-label={`Remove ${skill.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
