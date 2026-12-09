"use client";

import { AlertCircle, FolderGit2, LoaderCircle, SquareCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRepos } from "@/hooks/user-repos";

export function OverviewDashboard() {
  const { data: repositories = [], isPending, isError, error } = useRepos();
  const indexedCount = repositories.filter(
    (repository) => repository.indexStatus === "READY"
  ).length;
  const indexingCount = repositories.filter(
    (repository) => repository.indexStatus === "INDEXING"
  ).length;
  const failedCount = repositories.filter(
    (repository) => repository.indexStatus === "FAILED"
  ).length;

  const metrics = [
    {
      label: "Repositories",
      value: repositories.length,
      icon: FolderGit2,
    },
    {
      label: "Indexed",
      value: indexedCount,
      icon: SquareCheck,
    },
    {
      label: "Indexing",
      value: indexingCount,
      icon: LoaderCircle,
    },
    {
      label: "Needs attention",
      value: failedCount,
      icon: AlertCircle,
    },
  ];

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 md:p-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Overview</h2>
        <p className="text-sm text-muted-foreground">
          A summary of your connected repositories and their indexing status.
        </p>
      </div>

      {isError && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Could not load repository overview</AlertTitle>
          <AlertDescription>
            {error instanceof Error ? error.message : "Please try again later."}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardHeader className="flex-row items-center justify-between gap-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {label}
              </CardTitle>
              <Icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isPending ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <p className="text-3xl font-semibold tracking-tight">{value}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Repository health</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {isPending
            ? "Loading repository status..."
            : repositories.length === 0
              ? "No repositories are connected yet. Visit Repositories to sync GitHub."
              : `${indexedCount} of ${repositories.length} repositories are indexed and ready.`}
        </CardContent>
      </Card>
    </section>
  );
}
