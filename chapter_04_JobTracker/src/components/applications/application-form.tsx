"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { STAGES, STAGE_LABELS } from "@/types";
import type { ApplicationStage } from "@prisma/client";

type ApplicationFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ApplicationForm({ open, onOpenChange }: ApplicationFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    company: "",
    role: "",
    location: "",
    salary: "",
    jobUrl: "",
    jobDescription: "",
    stage: "WISHLIST" as ApplicationStage,
  });

  const update = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));
  const updateStage = (value: string | null) => {
    if (value) update("stage", value);
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to create application");
      }
      toast.success("Application added");
      setForm({ company: "", role: "", location: "", salary: "", jobUrl: "", jobDescription: "", stage: "WISHLIST" });
      onOpenChange(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create application");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add application</DialogTitle>
          <DialogDescription>Track a new job application.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="company">Company *</Label>
            <Input id="company" value={form.company} onChange={(e) => update("company", e.target.value)} required placeholder="Google" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="role">Role *</Label>
            <Input id="role" value={form.role} onChange={(e) => update("role", e.target.value)} required placeholder="QA Automation Engineer" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="Bangalore" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="salary">Salary</Label>
              <Input id="salary" value={form.salary} onChange={(e) => update("salary", e.target.value)} placeholder="₹24-32 LPA" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="stage">Stage</Label>
            <Select value={form.stage} onValueChange={updateStage}>
              <SelectTrigger id="stage" className="w-full">
                <SelectValue placeholder="Stage" />
              </SelectTrigger>
              <SelectContent>
                {STAGES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STAGE_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="jobUrl">Job URL</Label>
            <Input id="jobUrl" type="url" value={form.jobUrl} onChange={(e) => update("jobUrl", e.target.value)} placeholder="https://careers.example.com/..." />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="jd">Job description</Label>
            <Textarea id="jd" rows={4} value={form.jobDescription} onChange={(e) => update("jobDescription", e.target.value)} placeholder="Paste the JD (optional — useful for match scoring)" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Add application"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
