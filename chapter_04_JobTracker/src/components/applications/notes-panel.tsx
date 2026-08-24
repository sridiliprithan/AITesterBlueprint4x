"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Note } from "@prisma/client";
import { format } from "date-fns";

export function NotesPanel({
  applicationId,
  notes,
}: {
  applicationId: string;
  notes: Note[];
}) {
  const router = useRouter();
  const [content, setContent] = useState("");

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      const res = await fetch(`/api/applications/${applicationId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error("Failed to add note");
      toast.success("Note saved");
      setContent("");
      router.refresh();
    } catch {
      toast.error("Failed to add note");
    }
  }

  return (
    <div className="space-y-3">
      {notes.length === 0 ? (
        <p className="text-sm text-muted-foreground">No notes yet.</p>
      ) : (
        notes.map((note) => (
          <div key={note.id} className="rounded-lg border bg-card p-3">
            <p className="text-sm leading-relaxed">{note.content}</p>
            <div className="mt-1 text-[11px] text-muted-foreground">
              {format(new Date(note.createdAt), "MMM d, yyyy · h:mm a")}
            </div>
          </div>
        ))
      )}
      <form onSubmit={addNote} className="space-y-2">
        <Textarea
          rows={3}
          placeholder="Add a note — interview impressions, follow-up reminders…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={!content.trim()}>
            <Send className="h-3.5 w-3.5" /> Add note
          </Button>
        </div>
      </form>
    </div>
  );
}
