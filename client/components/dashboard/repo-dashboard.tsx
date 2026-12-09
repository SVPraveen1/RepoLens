"use client";

import { RefreshCw, Search } from "lucide-react";
import { useState } from "react";
import { IndexErrorAlert } from "@/components/dashboard/index-error-alert";
import { RepoCard } from "@/components/dashboard/repo-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useRefreshRepos, useRepos } from "@/hooks/user-repos";
import type { IndexStatus, Repository } from "@/lib/api";

type VisibilityFilter = "ALL" | "PUBLIC" | "PRIVATE";
type StatusFilter = "ALL" | IndexStatus;

const visibilityFilters: { label: string; value: VisibilityFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Public", value: "PUBLIC" },
  { label: "Private", value: "PRIVATE" },
];

const statusFilters: { label: string; value: StatusFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Ready", value: "READY" },
  { label: "Indexing", value: "INDEXING" },
  { label: "New", value: "PENDING" },
  { label: "Failed", value: "FAILED" },
];

function FilterButton({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      aria-pressed={selected}
      onClick={onClick}
      className={
        selected
          ? "h-7 rounded-full bg-sky-500/15 px-3 text-sky-700 hover:bg-sky-500/20 hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200"
          : "h-7 rounded-full px-3 text-muted-foreground"
      }
    >
      {label}
    </Button>
  );
}

function matchesVisibility(
  repository: Repository,
  visibility: VisibilityFilter
) {
  if (visibility === "ALL") return true;
  return visibility === "PRIVATE" ? repository.isPrivate : !repository.isPrivate;
}

export function RepoDashboard() {
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState<VisibilityFilter>("ALL");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const reposQuery = useRepos();
  const refreshRepos = useRefreshRepos();
  const repositories = reposQuery.data ?? [];
  const readyCount = repositories.filter(
    (repository) => repository.indexStatus === "READY"
  ).length;
  const query = search.trim().toLowerCase();
  const filteredRepositories = repositories.filter(
    (repository) =>
      matchesVisibility(repository, visibility) &&
      (status === "ALL" || repository.indexStatus === status) &&
      `${repository.fullName} ${repository.description ?? ""} ${repository.language ?? ""}`
        .toLowerCase()
        .includes(query)
  );

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b bg-background/95 px-4 py-3 backdrop-blur md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <SidebarTrigger className="-ml-1" />
            <div className="min-w-0">
              <h1 className="truncate font-heading text-lg font-semibold">
                Repositories
              </h1>
              <p className="truncate text-xs text-muted-foreground">
                {reposQuery.isPending
                  ? "Loading repositories..."
                  : `${repositories.length} connected · ${readyCount} ready`}
              </p>
            </div>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search repositories..."
                aria-label="Search repositories"
                className="h-9 rounded-xl border-border/70 bg-muted/40 pl-9"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refreshRepos.mutate()}
              disabled={refreshRepos.isPending}
              className="h-9 shrink-0 rounded-xl"
            >
              <RefreshCw
                className={refreshRepos.isPending ? "animate-spin" : undefined}
              />
              {refreshRepos.isPending ? "Syncing..." : "Sync"}
            </Button>
            <ModeToggle />
          </div>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b px-4 py-3 md:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-muted-foreground">
            Visibility
          </span>
          {visibilityFilters.map((filter) => (
            <FilterButton
              key={filter.value}
              label={filter.label}
              selected={visibility === filter.value}
              onClick={() => setVisibility(filter.value)}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-muted-foreground">
            Status
          </span>
          {statusFilters.map((filter) => (
            <FilterButton
              key={filter.value}
              label={filter.label}
              selected={status === filter.value}
              onClick={() => setStatus(filter.value)}
            />
          ))}
        </div>
      </div>

      {reposQuery.isError && repositories.length === 0 && (
        <div className="px-4 pt-4 md:px-6">
          <IndexErrorAlert
            message={
              reposQuery.error instanceof Error
                ? reposQuery.error.message
                : "Unable to load your repositories."
            }
            title="Could not load repositories"
          />
        </div>
      )}

      <div className="flex-1 p-4 md:p-6">
        {reposQuery.isPending ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-64" />
            ))}
          </div>
        ) : filteredRepositories.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredRepositories.map((repository) => (
              <RepoCard key={repository.id} repository={repository} />
            ))}
          </div>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-6 text-center">
            <h3 className="font-medium">
              {repositories.length === 0
                ? "No repositories synced yet"
                : "No repositories match these filters"}
            </h3>
            <p className="max-w-md text-sm text-muted-foreground">
              {repositories.length === 0
                ? "Sync your GitHub account to load your repositories here."
                : "Adjust the search or filters to see more repositories."}
            </p>
            {repositories.length === 0 && (
              <Button
                variant="outline"
                onClick={() => refreshRepos.mutate()}
                disabled={refreshRepos.isPending}
                className="mt-2"
              >
                <RefreshCw />
                Sync GitHub
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
