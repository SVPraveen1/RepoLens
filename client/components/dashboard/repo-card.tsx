"use client";

import { useRouter } from "next/navigation";
import {
  Code2,
  ExternalLink,
  GitBranch,
  Globe2,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import { IndexErrorAlert } from "@/components/dashboard/index-error-alert";
import { LanguageBadge } from "@/components/dashboard/language-badge";
import { RepoStatus } from "@/components/dashboard/repo-status";
import { useStartIndexing } from "@/hooks/user-repos";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Repository } from "@/lib/api";

export function RepoCard({ repository }: { repository: Repository }) {
  const router = useRouter();
  const startIndexing = useStartIndexing();

  function openChatOrStartIndexing() {
    if(repository.indexStatus === "READY" || repository.indexStatus === "INDEXING") {
      router.push(`/chat/${repository.id}`);
      return;
    }

    startIndexing.mutate(repository.id, {
      onSuccess: () => router.push(`/chat/${repository.id}`),
    });
  }

  const actionLabel = startIndexing.isPending
    ? "Starting..."
    : repository.indexStatus === "READY"
      ? "Open chat"
      : repository.indexStatus === "INDEXING"
        ? "View progress"
        : repository.indexStatus === "FAILED"
          ? "Retry index"
          : "Index";

  return (
    <Card className="h-full rounded-2xl border border-border/70 bg-card py-0 shadow-sm transition-colors hover:border-sky-500/40">
      <CardHeader className="gap-3 border-b border-border/60 py-4">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {repository.language ? (
              <LanguageBadge
                language={repository.language}
                showLabel={false}
                iconSize="lg"
              />
            ) : (
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <Code2 className="size-4" />
              </span>
            )}
            <div className="min-w-0 space-y-0.5">
              <p className="truncate text-xs text-muted-foreground">
                {repository.owner}
              </p>
              <CardTitle className="truncate text-base">
                {repository.name}
              </CardTitle>
            </div>
          </div>
          <RepoStatus
            indexStatus={repository.indexStatus}
            filesProcessed={repository.filesProcessed}
            filesTotal={repository.filesTotal}
          />
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4 py-4">
        <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
          {repository.description || "No description provided."}
        </p>
        <div className="flex min-h-7 flex-wrap items-center gap-2">
          <Badge variant="outline">
            {repository.isPrivate ? (
              <LockKeyhole data-icon="inline-start" />
            ) : (
              <Globe2 data-icon="inline-start" />
            )}
            {repository.isPrivate ? "Private" : "Public"}
          </Badge>
          {repository.defaultBranch && (
            <Badge variant="outline">
              <GitBranch data-icon="inline-start" />
              {repository.defaultBranch}
            </Badge>
          )}
          <LanguageBadge
            language={repository.language}
            iconSize="sm"
            className="rounded-full border border-border px-2 py-0.5"
          />
        </div>
        {repository.indexStatus === "FAILED" && (
          <IndexErrorAlert
            message={repository.errorMessage}
            repositoryName={repository.fullName}
          />
        )}
        <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-3">
          {repository.htmlUrl ? (
            <a
              href={repository.htmlUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <ExternalLink className="size-4" />
              GitHub
            </a>
          ) : (
            <span />
          )}
          <Button
            size="sm"
            onClick={openChatOrStartIndexing}
            disabled={startIndexing.isPending}
            title={
              repository.indexStatus === "READY"
                ? "Open repository chat"
                : repository.indexStatus === "INDEXING"
                  ? "View indexing progress"
                  : "Index this repository and open its chat"
            }
            className="h-8 rounded-xl bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600"
          >
            <Sparkles />
            {actionLabel}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
