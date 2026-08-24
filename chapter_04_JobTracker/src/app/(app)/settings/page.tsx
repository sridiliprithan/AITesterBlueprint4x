import { PageHeader } from "@/components/shared/page-header";
import { SettingsClient } from "@/components/settings/settings-client";
import { getUser } from "@/lib/repositories/user";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getUser();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Your profile, appearance, and AI provider configuration."
      />
      {user ? (
        <SettingsClient user={user} />
      ) : (
        <p className="text-sm text-muted-foreground">
          No user found — run <code className="rounded bg-muted px-1.5 py-0.5">npm run db:seed</code> first.
        </p>
      )}
    </div>
  );
}
