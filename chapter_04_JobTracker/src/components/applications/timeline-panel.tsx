"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import type { TimelineEvent } from "@prisma/client";

export function TimelinePanel({
  applicationId,
  events,
}: {
  applicationId: string;
  events: TimelineEvent[];
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");

  async function addEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await fetch(`/api/applications/${applicationId}/timeline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, date: date || undefined }),
      });
      if (!res.ok) throw new Error("Failed to add event");
      toast.success("Timeline updated");
      setTitle("");
      setDate("");
      setAdding(false);
      router.refresh();
    } catch {
      toast.error("Failed to add event");
    }
  }

  return (
    <div className="space-y-4">
      {events.length === 0 ? (
        <p className="text-sm text-muted-foreground">No timeline events yet.</p>
      ) : (
        <ol className="relative space-y-4 border-l pl-5">
          {events.map((event) => (
            <li key={event.id} className="relative">
              <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-primary bg-background" />
              <div className="text-sm font-medium">{event.title}</div>
              <div className="text-xs text-muted-foreground">{format(new Date(event.date), "MMM d, yyyy")}</div>
              {event.description ? (
                <p className="mt-1 text-sm text-muted-foreground">{event.description}</p>
              ) : null}
            </li>
          ))}
        </ol>
      )}

      {adding ? (
        <form onSubmit={addEvent} className="space-y-2 rounded-lg border p-3">
          <Input placeholder="What happened?" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Add
            </Button>
          </div>
        </form>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" /> Add event
        </Button>
      )}
    </div>
  );
}
