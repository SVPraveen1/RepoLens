"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, Settings } from "lucide-react";

import { DevPilotIcon } from "@/components/icons/devpilot-icon";
import { CommandPalette } from "@/components/layout/command-palette";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import {
  dashboardNavGroups,
  isDashboardNavActive,
} from "@/lib/dashboard.nav";
import { cn } from "@/lib/utils";

const topNavItems = dashboardNavGroups.flatMap((group) => group.items);

function isWorkspaceNavActive(pathname: string, href: string, exact = false) {
  return (
    isDashboardNavActive(pathname, href, exact) ||
    (href === "/dashboard" && pathname.startsWith("/chat/"))
  );
}

export function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  const [commandOpen, setCommandOpen] = React.useState(false);

  const accountName =
    user?.githubUsername?.toString() ||
    user?.displayName?.toString() ||
    "GitHub user";
  const avatarUrl = user?.avatarUrl ? String(user.avatarUrl) : undefined;

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 md:px-6">
          <Link
            href="/dashboard"
            className="flex min-w-0 shrink-0 items-center gap-2.5 justify-self-start"
          >
            <DevPilotIcon className="size-9 rounded-xl" />
            <span className="font-heading text-xl font-semibold tracking-tight">
              RepoLens
            </span>
          </Link>

          <nav
            aria-label="Workspace navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {topNavItems.map((item) => {
              const Icon = item.icon;
              const active = isWorkspaceNavActive(
                pathname,
                item.href,
                item.exact
              );
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" />
                  {item.title}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center justify-self-end gap-2">
            <ModeToggle />

            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Open account menu"
                  render={
                    <button
                      type="button"
                      className="inline-flex h-10 items-center gap-2 rounded-xl border border-border/70 bg-card/70 px-2 pr-3 text-sm transition-colors hover:border-border hover:bg-accent/60"
                    />
                  }
                >
                  <Avatar className="size-6">
                    {avatarUrl && (
                      <AvatarImage src={avatarUrl} alt={accountName} />
                    )}
                    <AvatarFallback className="text-xs">
                      {accountName.slice(0, 1).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-36 truncate font-medium sm:inline">
                    {accountName}
                  </span>
                  <ChevronDown className="size-4 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={8} className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="truncate text-sm font-medium">
                      {user.displayName?.toString() || accountName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      @{accountName}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href="/dashboard/settings" />}>
                    <Settings />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={logout.isPending}
                    onClick={() => logout.mutate()}
                    className="text-destructive focus:text-destructive"
                  >
                    <LogOut />
                    {logout.isPending ? "Logging out..." : "Log out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* Mobile nav strip */}
        <nav
          aria-label="Mobile navigation"
          className="flex items-center gap-1 overflow-x-auto border-t border-border/50 px-4 py-2 md:hidden"
        >
          {topNavItems.map((item) => {
            const Icon = item.icon;
            const active = isWorkspaceNavActive(
              pathname,
              item.href,
              item.exact
            );
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-4" />
                {item.title}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="flex flex-1 flex-col">{children}</main>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 font-semibold tracking-tight",
        className
      )}
    >
      <DevPilotIcon className="size-9 rounded-xl" />
      <span className="font-heading text-xl leading-none">RepoLens</span>
    </div>
  );
}

export function GhostButtonLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className={className}
      render={<Link href={href} />}
    >
      {children}
    </Button>
  );
}
