"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ArrowRight,
  FolderGit2,
  LayoutGrid,
  Moon,
  Search,
  Settings,
  Sun,
} from "lucide-react";

import { IndexStatusBadge } from "@/components/dashboard/repo-status";
import { LanguageIcon } from "@/components/icons/language-icon";
import { useRepos } from "@/hooks/user-repos";
import { cn } from "@/lib/utils";

type PaletteItem =
  | {
      kind: "repo";
      id: string;
      title: string;
      subtitle: string;
      language: string | null;
      status: "PENDING" | "INDEXING" | "READY" | "FAILED";
      href: string;
    }
  | {
      kind: "nav";
      id: string;
      title: string;
      subtitle: string;
      icon: typeof LayoutGrid;
      onSelect: () => void;
    };

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const reposQuery = useRepos();
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        onOpenChange(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  React.useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 10);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const items = React.useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const repos = (reposQuery.data ?? [])
      .filter((repo) => {
        if (!q) return true;
        return (
          repo.fullName.toLowerCase().includes(q) ||
          (repo.description ?? "").toLowerCase().includes(q) ||
          (repo.language ?? "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.indexStatus === "READY" && b.indexStatus !== "READY") return -1;
        if (b.indexStatus === "READY" && a.indexStatus !== "READY") return 1;
        return a.name.localeCompare(b.name);
      })
      .slice(0, 8)
      .map(
        (repo): PaletteItem => ({
          kind: "repo",
          id: `repo-${repo.id}`,
          title: repo.fullName,
          subtitle: repo.description || `${repo.defaultBranch} branch`,
          language: repo.language,
          status: repo.indexStatus,
          href: `/chat/${repo.id}`,
        })
      );

    const allNavItems: PaletteItem[] = [
      {
        kind: "nav",
        id: "nav-repositories",
        title: "Repositories",
        subtitle: "Browse and manage connected GitHub repositories",
        icon: FolderGit2,
        onSelect: () => router.push("/dashboard"),
      },
      {
        kind: "nav",
        id: "nav-overview",
        title: "Overview",
        subtitle: "Workspace metrics and recent activity",
        icon: LayoutGrid,
        onSelect: () => router.push("/dashboard/overview"),
      },
      {
        kind: "nav",
        id: "nav-settings",
        title: "Settings",
        subtitle: "Profile, theme, and GitHub connection",
        icon: Settings,
        onSelect: () => router.push("/dashboard/settings"),
      },
      {
        kind: "nav",
        id: "nav-theme",
        title:
          resolvedTheme === "dark"
            ? "Switch to Light Mode"
            : "Switch to Dark Mode",
        subtitle: "Toggle interface appearance",
        icon: resolvedTheme === "dark" ? Sun : Moon,
        onSelect: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
    ];

    const navItems = allNavItems.filter(
      (item) =>
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
    );

    return [...repos, ...navItems];
  }, [query, reposQuery.data, resolvedTheme, router, setTheme]);

  React.useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function runItem(item: PaletteItem) {
    onOpenChange(false);
    if (item.kind === "repo") {
      router.push(item.href);
    } else {
      item.onSelect();
    }
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (items.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = items[activeIndex];
      if (target) runItem(target);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-md transition-opacity"
        onClick={() => onOpenChange(false)}
      />

      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-border/80 bg-popover/95 shadow-2xl shadow-black/40 backdrop-blur-xl animate-in fade-in-0 zoom-in-95 duration-150">
        <div className="flex items-center gap-3 border-b border-border/70 px-4 py-3.5">
          <Search className="size-4 shrink-0 text-primary" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search repositories, jump to pages, or run commands…"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <kbd className="hidden rounded-md border border-border/70 bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-block">
            ESC
          </kbd>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No matching repositories or commands.
            </div>
          ) : (
            <div className="space-y-1">
              {items.map((item, idx) => {
                const isActive = idx === activeIndex;
                if (item.kind === "repo") {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => runItem(item)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                        isActive ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <LanguageIcon
                          language={item.language}
                          size="sm"
                          className="shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {item.title}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <IndexStatusBadge status={item.status} />
                        <ArrowRight className="size-3.5 text-muted-foreground" />
                      </div>
                    </button>
                  );
                }

                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => runItem(item)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                      isActive ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-muted/50 text-muted-foreground">
                        <Icon className="size-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border/70 bg-muted/30 px-4 py-2 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-border/70 bg-background px-1 font-mono text-[10px]">
                ↑↓
              </kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-border/70 bg-background px-1 font-mono text-[10px]">
                ↵
              </kbd>
              Open
            </span>
          </div>
          <span className="font-mono">Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
