"use client";

import { AlertCircle, MessageSquare, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { IndexingState } from "@/components/chat/indexing-state";
import { AppShell } from "@/components/layout/app-shell";
import { useRepository, useStartIndexing } from "@/hooks/user-repos";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

export default function ChatView({ repoId }: { repoId: string }) {
  const router = useRouter();
  const repositoryQuery = useRepository(repoId);
  const startIndexing = useStartIndexing();
  const repository = repositoryQuery.data;

  if (repositoryQuery.isPending) {
    return (
      <AppShell title="Repository chat">
        <div className="flex flex-1 items-center justify-center">
          <Spinner className="size-6" />
        </div>
      </AppShell>
    );
  }

  if (repositoryQuery.isError || !repository) {
    return (
      <AppShell title="Repository chat">
        <div className="mx-auto flex w-full max-w-3xl flex-1 items-center p-4">
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>Could not load repository</AlertTitle>
            <AlertDescription>
              {repositoryQuery.error instanceof Error
                ? repositoryQuery.error.message
                : "This repository may not exist or you may not have access."}
            </AlertDescription>
          </Alert>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={repository.fullName}
      description="Chat with your repository"
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push("/dashboard")}
        >
          Repositories
        </Button>
      }
    >
      {repository.indexStatus === "READY" ? (
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center p-4 md:p-8">
          <Card className="border-sky-500/20">
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-300">
                <MessageSquare className="size-6" />
              </span>
              <div className="space-y-2">
                <h2 className="text-xl font-semibold">
                  {repository.fullName} is indexed
                </h2>
                <p className="max-w-lg text-sm text-muted-foreground">
                  {repository.chunkCount} code chunks are ready. The chat
                  interface is not connected yet.
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => router.push("/dashboard")}
              >
                Back to repositories
              </Button>
            </CardContent>
          </Card>
        </main>
      ) : repository.indexStatus === "PENDING" ? (
        <main className="mx-auto flex w-full max-w-3xl flex-1 items-center p-4 md:p-8">
          <Card className="w-full">
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-300">
                <Sparkles className="size-6" />
              </span>
              <div className="space-y-2">
                <h2 className="text-xl font-semibold">Index this repository</h2>
                <p className="text-sm text-muted-foreground">
                  Index its code before opening a repository chat.
                </p>
              </div>
              <Button
                onClick={() => startIndexing.mutate(repository.id)}
                disabled={startIndexing.isPending}
              >
                {startIndexing.isPending ? "Starting..." : "Start indexing"}
              </Button>
            </CardContent>
          </Card>
        </main>
      ) : (
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col p-4 md:p-8">
          <IndexingState repo={repository} />
        </main>
      )}
    </AppShell>
  );
}