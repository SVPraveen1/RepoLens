"use client";

import { useMemo, useState } from "react";
import { FolderGit2 } from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { RepoCard } from "@/components/dashboard/repo-card";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useRefreshRepos, useRepos } from "@/hooks/user-repos";
import type { IndexStatus } from "@/lib/api";

type FilterStatus = "ALL" | IndexStatus;

export function RepoDashboard() {
  const reposQuery = useRepos();
  const refresh = useRefreshRepos();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<FilterStatus>("ALL");
  const [visibility, setVisibility] = useState<"all" | "public" | "private">(
    "all"
  );
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const filtered = useMemo(() => {
    const list = reposQuery.data ?? [];
    const query = search.trim().toLowerCase();

    return list
      .filter((repo) => {
        if (status !== "ALL" && repo.indexStatus !== status) return false;
        if (visibility === "private" && !repo.isPrivate) return false;
        if (visibility === "public" && repo.isPrivate) return false;
        if (!query) return true;
        return (
          repo.fullName.toLowerCase().includes(query) ||
          (repo.description ?? "").toLowerCase().includes(query) ||
          (repo.language ?? "").toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const rank = (s: IndexStatus) =>
          s === "READY" ? 0 : s === "INDEXING" ? 1 : s === "FAILED" ? 2 : 3;
        const diff = rank(a.indexStatus) - rank(b.indexStatus);
        if (diff !== 0) return diff;
        return a.name.localeCompare(b.name);
      });
  }, [reposQuery.data, search, status, visibility]);

  const readyCount =
    reposQuery.data?.filter((r) => r.indexStatus === "READY").length ?? 0;

  return (
    <div className="flex min-h-full flex-col">
      <DashboardHeader
        search={search}
        onSearchChange={setSearch}
        visibility={visibility}
        onVisibilityChange={setVisibility}
        status={status}
        onStatusChange={setStatus}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        totalCount={reposQuery.data?.length}
        readyCount={readyCount}
        onSync={() => refresh.mutate()}
        isSyncing={refresh.isPending || reposQuery.isFetching}
      />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-6 md:px-6">
        {reposQuery.isLoading && (
          <div className="space-y-2.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-2xl" />
            ))}
          </div>
        )}

        {reposQuery.isError && (
          <Empty className="rounded-2xl border border-border/70 bg-card/50">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderGit2 />
              </EmptyMedia>
              <EmptyTitle>Couldn’t load repositories</EmptyTitle>
              <EmptyDescription>
                {(reposQuery.error as Error).message}
              </EmptyDescription>
            </EmptyHeader>
            <Button onClick={() => void reposQuery.refetch()}>Try again</Button>
          </Empty>
        )}

        {reposQuery.isSuccess && filtered.length === 0 && (
          <Empty className="rounded-2xl border border-border/70 bg-card/50">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderGit2 />
              </EmptyMedia>
              <EmptyTitle>No repositories match</EmptyTitle>
              <EmptyDescription>
                Try clearing filters or syncing again.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {reposQuery.isSuccess && filtered.length > 0 && viewMode === "list" && (
          <div className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/70 bg-card/85 shadow-xs">
            {filtered.map((repo) => (
              <RepoCard key={repo.id} repo={repo} layout="list" />
            ))}
          </div>
        )}

        {reposQuery.isSuccess && filtered.length > 0 && viewMode === "grid" && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((repo) => (
              <RepoCard key={repo.id} repo={repo} layout="grid" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
