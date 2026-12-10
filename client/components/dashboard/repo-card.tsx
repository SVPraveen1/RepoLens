"use client";

import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ExternalLink,
  GitBranch,
  Lock,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

import { IndexErrorAlert } from "@/components/dashboard/index-error-alert";
import { LanguageBadge } from "@/components/dashboard/language-badge";
import { IndexStatusBadge } from "@/components/dashboard/repo-status";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import {
  getRepoProgress,
  useCancelIndexing,
  useDeleteIndex,
  useStartIndexing,
} from "@/hooks/user-repos";
import type { Repository } from "@/lib/api";
import { cn } from "@/lib/utils";

export function RepoCard({
  repo,
  layout = "grid",
}: {
  repo: Repository;
  layout?: "list" | "grid";
}) {
  const router = useRouter();
  const indexMutation = useStartIndexing();
  const cancelMutation = useCancelIndexing();
  const deleteMutation = useDeleteIndex();

  const isIndexing = repo.indexStatus === "INDEXING" || indexMutation.isPending;
  const isReady = repo.indexStatus === "READY";
  const isFailed = repo.indexStatus === "FAILED";
  const canDeleteIndex =
    !isIndexing && (isReady || isFailed || repo.chunkCount > 0);
  const progress = getRepoProgress(repo);

  function openChat() {
    router.push(`/chat/${repo.id}`);
  }

  function handlePrimary() {
    if (isReady) {
      openChat();
      return;
    }
    indexMutation.mutate(repo.id, {
      onSuccess: () => router.push(`/chat/${repo.id}`),
    });
  }

  if (layout === "list") {
    return (
      <article
        className={cn(
          "group flex flex-col gap-3 px-4 py-3.5 transition-colors sm:px-5 lg:flex-row lg:items-center lg:justify-between",
          isFailed
            ? "bg-destructive/[0.03] hover:bg-destructive/[0.06]"
            : "hover:bg-muted/35"
        )}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
          <LanguageBadge language={repo.language} showLabel={false} />

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h3 className="truncate font-heading text-sm font-semibold tracking-tight text-foreground">
                <span className="font-normal text-muted-foreground">
                  {repo.owner} /{" "}
                </span>
                {repo.name}
              </h3>

              {repo.isPrivate && (
                <span className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                  <Lock className="size-2.5" />
                  Private
                </span>
              )}

              <span className="inline-flex items-center gap-1 rounded-md border border-border/50 bg-muted/30 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                <GitBranch className="size-2.5" />
                {repo.defaultBranch}
              </span>

              {repo.language && (
                <span className="text-[11px] font-medium text-muted-foreground">
                  {repo.language}
                </span>
              )}

              {repo.chunkCount > 0 && (
                <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  · {repo.chunkCount.toLocaleString()} chunks
                </span>
              )}
            </div>

            {!isFailed ? (
              <p
                className={cn(
                  "line-clamp-1 text-xs",
                  repo.description
                    ? "text-muted-foreground"
                    : "text-muted-foreground/45 italic"
                )}
              >
                {repo.description || "No description provided."}
              </p>
            ) : repo.errorMessage ? (
              <p className="line-clamp-1 text-xs text-destructive">
                {repo.errorMessage}
              </p>
            ) : null}

            {isIndexing && (
              <div className="flex max-w-md items-center gap-3 pt-1">
                <Progress value={progress || 8} className="h-1.5 flex-1" />
                <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {repo.filesProcessed}/{repo.filesTotal || "?"}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 pl-11 sm:pl-0 lg:justify-end">
          <IndexStatusBadge status={repo.indexStatus} />

          <div className="flex items-center gap-1.5">
            {repo.htmlUrl && (
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground hover:text-foreground"
                aria-label={`Open ${repo.fullName} on GitHub`}
                render={
                  <a href={repo.htmlUrl} target="_blank" rel="noreferrer" />
                }
              >
                <ExternalLink className="size-3.5" />
              </Button>
            )}

            {canDeleteIndex && (
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                aria-label={`Delete index for ${repo.fullName}`}
                title="Delete indexed data"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(repo.id)}
              >
                {deleteMutation.isPending ? (
                  <Spinner className="size-3.5" />
                ) : (
                  <Trash2 className="size-3.5" />
                )}
              </Button>
            )}

            {isIndexing ? (
              <Button
                size="sm"
                variant="outline"
                className="h-8 border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive/10"
                disabled={cancelMutation.isPending}
                onClick={() => cancelMutation.mutate(repo.id)}
              >
                {cancelMutation.isPending ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <X data-icon="inline-start" className="size-3.5" />
                )}
                Cancel
              </Button>
            ) : (
              <Button
                size="sm"
                variant={isFailed ? "outline" : isReady ? "default" : "secondary"}
                className={cn(
                  "h-8 px-3 text-xs font-medium",
                  isFailed &&
                    "border-destructive/30 text-destructive hover:bg-destructive/10"
                )}
                onClick={handlePrimary}
              >
                {isReady ? (
                  <>
                    Open chat
                    <ArrowRight data-icon="inline-end" />
                  </>
                ) : isFailed ? (
                  <>
                    <RotateCcw data-icon="inline-start" />
                    Retry
                  </>
                ) : (
                  <>
                    <Sparkles data-icon="inline-start" />
                    Index
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-card/95 transition-all duration-200",
        isFailed
          ? "border-destructive/30 bg-destructive/[0.03] hover:border-destructive/50"
          : isReady
            ? "border-border/80 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
            : isIndexing
              ? "border-primary/35 shadow-sm shadow-primary/5"
              : "border-border/70 hover:-translate-y-0.5 hover:border-border hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/30"
      )}
    >
      <div
        className={cn(
          "h-0.5 w-full transition-colors",
          isReady
            ? "bg-primary/80"
            : isIndexing
              ? "bg-amber-500/80"
              : isFailed
                ? "bg-destructive/70"
                : "bg-transparent group-hover:bg-border/80"
        )}
      />

      <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <LanguageBadge language={repo.language} showLabel={false} />
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium tracking-wide text-muted-foreground">
              {repo.owner}
            </p>
            <h3 className="truncate text-[15px] font-semibold tracking-tight text-foreground">
              {repo.name}
            </h3>
          </div>
        </div>
        <IndexStatusBadge status={repo.indexStatus} className="shrink-0" />
      </div>

      <div className="flex flex-1 flex-col gap-3.5 px-5 pb-4">
        {!isFailed && (
          <p
            className={cn(
              "line-clamp-2 min-h-10 text-[13px] leading-relaxed",
              repo.description
                ? "text-muted-foreground"
                : "text-muted-foreground/45 italic"
            )}
          >
            {repo.description || "No description provided."}
          </p>
        )}

        {isFailed && repo.description && (
          <p className="line-clamp-1 text-[13px] text-muted-foreground">
            {repo.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {repo.isPrivate && (
            <span className="inline-flex items-center gap-1 rounded-md border border-border/50 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              <Lock className="size-3" />
              Private
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-md border border-border/50 bg-muted/40 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
            <GitBranch className="size-3" />
            {repo.defaultBranch}
          </span>
          {repo.language && (
            <span className="inline-flex items-center rounded-md border border-border/50 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground/85">
              {repo.language}
            </span>
          )}
          {repo.chunkCount > 0 && (
            <span
              className={cn(
                "rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums",
                isFailed
                  ? "border-destructive/20 bg-destructive/10 text-destructive"
                  : "border-border/50 bg-muted/40 text-muted-foreground"
              )}
            >
              {repo.chunkCount.toLocaleString()} chunks
              {isFailed ? " indexed" : ""}
            </span>
          )}
        </div>

        {isIndexing && (
          <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/[0.04] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground/90">
                Indexing repository…
              </span>
              <span className="font-mono text-muted-foreground tabular-nums">
                {repo.filesProcessed}/{repo.filesTotal || "?"}
              </span>
            </div>
            <Progress value={progress || 8} />
          </div>
        )}

        {isFailed && repo.errorMessage && (
          <IndexErrorAlert message={repo.errorMessage} />
        )}
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 bg-muted/20 px-5 py-3">
        <div className="flex items-center gap-1">
          {repo.htmlUrl && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
              render={
                <a href={repo.htmlUrl} target="_blank" rel="noreferrer" />
              }
            >
              <ExternalLink data-icon="inline-start" className="size-3.5" />
              GitHub
            </Button>
          )}

          {canDeleteIndex && (
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              aria-label={`Delete index for ${repo.fullName}`}
              title="Delete indexed data"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(repo.id)}
            >
              {deleteMutation.isPending ? (
                <Spinner className="size-3.5" />
              ) : (
                <Trash2 className="size-3.5" />
              )}
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isIndexing ? (
            <Button
              size="sm"
              variant="outline"
              className="h-8 border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive/10"
              disabled={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate(repo.id)}
            >
              {cancelMutation.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <X data-icon="inline-start" className="size-3.5" />
              )}
              Cancel
            </Button>
          ) : (
            <Button
              size="sm"
              variant={isFailed ? "outline" : isReady ? "default" : "secondary"}
              className={cn(
                "h-8 px-3.5 text-xs font-medium",
                isFailed &&
                  "border-destructive/30 text-destructive hover:bg-destructive/10"
              )}
              onClick={handlePrimary}
            >
              {isReady ? (
                <>
                  Open
                  <ArrowRight data-icon="inline-end" />
                </>
              ) : isFailed ? (
                <>
                  <RotateCcw data-icon="inline-start" />
                  Retry
                </>
              ) : (
                <>
                  <Sparkles data-icon="inline-start" />
                  Index
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
