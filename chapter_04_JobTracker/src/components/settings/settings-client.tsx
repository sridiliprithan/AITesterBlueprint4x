"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

const AI_CONFIG_KEY = "qa-careeros-ai-config";

type AIConfig = {
  provider: string;
  baseUrl: string;
  apiKey: string;
  model: string;
};

function loadAIConfig(): AIConfig {
  try {
    const raw = localStorage.getItem(AI_CONFIG_KEY);
    if (raw) return JSON.parse(raw) as AIConfig;
  } catch {}
  return { provider: "mock", baseUrl: "", apiKey: "", model: "" };
}

export function SettingsClient({ user }: { user: { name: string; title: string | null; location: string | null; bio: string | null } }) {
  const { setTheme, resolvedTheme } = useTheme();
  const [ai, setAi] = useState<AIConfig>(() => loadAIConfig());
  const [profile, setProfile] = useState({
    name: user.name,
    title: user.title ?? "",
    location: user.location ?? "",
    bio: user.bio ?? "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  function saveAI() {
    localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(ai));
    toast.success("AI settings saved for this session");
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          title: profile.title || null,
          location: profile.location || null,
          bio: profile.bio || null,
        }),
      });
      if (!res.ok) throw new Error("Failed to save profile");
      toast.success("Profile saved");
    } catch {
      toast.error("Failed to save profile");
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>How you appear in match scores and the coach context.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={profile.title} onChange={(e) => setProfile((p) => ({ ...p, title: e.target.value }))} placeholder="Senior QA Engineer" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" value={profile.location} onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))} placeholder="Bangalore, India" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" rows={3} value={profile.bio} onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))} />
            </div>
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? "Saving…" : "Save profile"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Dark mode is the default — this app looks best in it.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Button
                variant={resolvedTheme === "dark" ? "default" : "outline"}
                onClick={() => setTheme("dark")}
              >
                Dark
              </Button>
              <Button
                variant={resolvedTheme === "light" ? "default" : "outline"}
                onClick={() => setTheme("light")}
              >
                Light
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Provider</CardTitle>
            <CardDescription>
              Mock mode needs no key and works offline. For real AI, use any OpenAI-compatible API.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label>Provider</Label>
              <Select value={ai.provider} onValueChange={(v) => setAi((a) => ({ ...a, provider: v ?? "mock" }))}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mock">Mock (offline)</SelectItem>
                  <SelectItem value="openai-compatible">OpenAI-compatible</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {ai.provider === "openai-compatible" ? (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="ai-base">Base URL</Label>
                  <Input
                    id="ai-base"
                    placeholder="https://api.openai.com/v1"
                    value={ai.baseUrl}
                    onChange={(e) => setAi((a) => ({ ...a, baseUrl: e.target.value }))}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="ai-key">API key</Label>
                  <Input
                    id="ai-key"
                    type="password"
                    placeholder="sk-…"
                    value={ai.apiKey}
                    onChange={(e) => setAi((a) => ({ ...a, apiKey: e.target.value }))}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="ai-model">Model</Label>
                  <Input
                    id="ai-model"
                    placeholder="gpt-4o-mini"
                    value={ai.model}
                    onChange={(e) => setAi((a) => ({ ...a, model: e.target.value }))}
                  />
                </div>
              </>
            ) : null}
            <Button onClick={saveAI}>Save AI settings</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
