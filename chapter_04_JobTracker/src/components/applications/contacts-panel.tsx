"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Mail, Phone, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CONTACT_LABELS } from "@/types";
import type { Contact, ContactType } from "@prisma/client";

export function ContactsPanel({
  applicationId,
  contacts,
}: {
  applicationId: string;
  contacts: Contact[];
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<ContactType>("RECRUITER");
  const [email, setEmail] = useState("");

  async function addContact(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const res = await fetch(`/api/applications/${applicationId}/contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type, email }),
      });
      if (!res.ok) throw new Error("Failed to add contact");
      toast.success("Contact added");
      setName("");
      setEmail("");
      setAdding(false);
      router.refresh();
    } catch {
      toast.error("Failed to add contact");
    }
  }

  return (
    <div className="space-y-3">
      {contacts.length === 0 ? (
        <p className="text-sm text-muted-foreground">No contacts saved yet.</p>
      ) : (
        contacts.map((c) => (
          <div key={c.id} className="flex items-start justify-between rounded-lg border bg-card p-3">
            <div>
              <div className="text-sm font-medium">{c.name}</div>
              <div className="text-xs text-muted-foreground">{CONTACT_LABELS[c.type]}</div>
              {c.email ? (
                <a href={`mailto:${c.email}`} className="mt-1 flex items-center gap-1 text-xs text-primary hover:underline">
                  <Mail className="h-3 w-3" /> {c.email}
                </a>
              ) : null}
              {c.phone ? (
                <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <Phone className="h-3 w-3" /> {c.phone}
                </div>
              ) : null}
            </div>
          </div>
        ))
      )}

      {adding ? (
        <form onSubmit={addContact} className="space-y-2 rounded-lg border p-3">
          <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Select value={type} onValueChange={(v) => setType(v as ContactType)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(CONTACT_LABELS) as ContactType[]).map((t) => (
                <SelectItem key={t} value={t}>
                  {CONTACT_LABELS[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input placeholder="Email (optional)" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save
            </Button>
          </div>
        </form>
      ) : (
        <Button variant="outline" size="sm" className="w-full" onClick={() => setAdding(true)}>
          <UserPlus className="h-4 w-4" /> Add contact
        </Button>
      )}
    </div>
  );
}
