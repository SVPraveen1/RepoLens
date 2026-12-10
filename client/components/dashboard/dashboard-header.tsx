"use client";

import { LayoutGrid, LayoutList, RefreshCw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IndexStatus } from "@/lib/api";
import { cn } from "@/lib/utils";

type FilterStatus = "ALL" | IndexStatus;

type DashboardHeaderProps = {
  search: string;
  onSearchChange: (value: string) => void;
  visibility: "all" | "public" | "private";
  onVisibilityChange: (value: "all" | "public" | "private") => void;
  status: FilterStatus;
  onStatusChange: (value: FilterStatus) => void;
  viewMode: "list" | "grid";
  onViewModeChange: (mode: "list" | "grid") => void;
  totalCount?: number;
  readyCount?: number;
  onSync: () => void;
  isSyncing?: boolean;
};

const visibilityFilters = [
  { value: "all" as const, label: "All" },
  { value: "public" as const, label: "Public" },
  { value: "private" as const, label: "Private" },
];

const statusFilters: { value: FilterStatus; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "READY", label: "Ready" },
  { value: "INDEXING", label: "Indexing" },
  { value: "PENDING", label: "New" },
  { value: "FAILED", label: "Failed" },
];

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all active:translate-y-0.5 active:shadow-none",
        active
          ? "border-primary/40 bg-primary text-primary-foreground shadow-[0_2px_0_var(--color-primary)] hover:bg-primary/90"
          : "border-border/80 bg-card text-muted-foreground shadow-[0_2px_0_var(--color-border)] hover:-translate-y-0.5 hover:bg-accent/70 hover:text-foreground hover:shadow-[0_3px_0_var(--color-border)]"
      )}
    >
      {children}
    </button>
  );
}

export function DashboardHeader({
  search,
  onSearchChange,
  visibility,
  onVisibilityChange,
  status,
  onStatusChange,
  viewMode,
  onViewModeChange,
  totalCount,
  readyCount,
  onSync,
  isSyncing,
}: DashboardHeaderProps) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-6 pb-3 md:px-6">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                Repositories
              </h1>
              {totalCount != null && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/80 px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                  <span>{totalCount} connected</span>
                  <span className="text-border">·</span>
                  <span className="text-primary">{readyCount ?? 0} ready</span>
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Index a repository to embed its source files and ask grounded questions.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative min-w-[220px] flex-1 sm:min-w-[260px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Filter repositories…"
                aria-label="Filter repositories"
                className="h-9 border-border/70 bg-background/80 pl-9 shadow-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-border/70 bg-background/80 p-0.5">
                <button
                  type="button"
                  onClick={() => onViewModeChange("list")}
                  aria-label="List view"
                  className={cn(
                    "rounded-md p-1.5 transition-colors",
                    viewMode === "list"
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <LayoutList className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onViewModeChange("grid")}
                  aria-label="Grid view"
                  className={cn(
                    "rounded-md p-1.5 transition-colors",
                    viewMode === "grid"
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <LayoutGrid className="size-3.5" />
                </button>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="h-9 border-border/70 bg-background/80 px-3"
                onClick={onSync}
                disabled={isSyncing}
              >
                <RefreshCw
                  data-icon="inline-start"
                  className={isSyncing ? "animate-spin" : undefined}
                />
                Sync
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Visibility
            </span>
            <div className="inline-flex flex-wrap items-center gap-2">
              {visibilityFilters.map((filter) => (
                <FilterPill
                  key={filter.value}
                  active={visibility === filter.value}
                  onClick={() => onVisibilityChange(filter.value)}
                >
                  {filter.label}
                </FilterPill>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Status
            </span>
            <div className="inline-flex flex-wrap items-center gap-2">
              {statusFilters.map((filter) => (
                <FilterPill
                  key={filter.value}
                  active={status === filter.value}
                  onClick={() => onStatusChange(filter.value)}
                >
                  {filter.label}
                </FilterPill>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
