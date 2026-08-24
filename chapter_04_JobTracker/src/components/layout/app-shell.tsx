"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  Search,
  FlaskConical,
  Mic,
  Bug,
  BarChart3,
  Bot,
  Settings,
  Bug as BugIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/applications", label: "Applications", icon: Briefcase },
  { href: "/job-analyzer", label: "Job Analyzer", icon: Search },
  { href: "/skills", label: "QA Skills", icon: FlaskConical },
  { href: "/interview", label: "Interview Coach", icon: Mic },
  { href: "/bug-lab", label: "Bug Lab", icon: Bug },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/career-coach", label: "AI Career Coach", icon: Bot },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-dvh bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r bg-sidebar lg:flex">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Main column */}
      <div className="flex min-h-dvh flex-col lg:pl-60">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold tracking-tight">
              <BugIcon className="h-5 w-5 text-primary" />
              QA CareerOS
            </Link>
          </div>
          <div className="hidden lg:block text-sm text-muted-foreground">
            Command center for your QA career
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/90 backdrop-blur-md lg:hidden">
        <div className="grid grid-cols-5">
          {NAV_ITEMS.slice(0, 4).map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
          <NavLink item={{ href: "/settings", label: "Profile", icon: Settings }} pathname={pathname} />
        </div>
      </nav>
    </div>
  );
}

function SidebarContent({ pathname }: { pathname: string }) {
  return (
    <>
      <div className="flex h-14 items-center gap-2 border-b px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <BugIcon className="h-4.5 w-4.5" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-tight">QA CareerOS</div>
          <div className="text-[11px] text-muted-foreground">Command center</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} sidebar />
        ))}
      </nav>

      <div className="border-t p-3">
        <NavLink item={{ href: "/settings", label: "Settings", icon: Settings }} pathname={pathname} sidebar />
      </div>
    </>
  );
}

function NavLink({
  item,
  pathname,
  sidebar,
}: {
  item: { href: string; label: string; icon: React.ComponentType<{ className?: string }> };
  pathname: string;
  sidebar?: boolean;
}) {
  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-2.5 rounded-md text-sm transition-colors",
        sidebar ? "px-3 py-2" : "flex-col gap-1 py-2 text-[10px]",
        isActive
          ? "bg-accent font-medium text-foreground"
          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
      )}
    >
      <item.icon className={cn("h-4.5 w-4.5", sidebar ? "" : "h-5 w-5")} />
      <span className={sidebar ? "" : "leading-none"}>{item.label}</span>
    </Link>
  );
}
