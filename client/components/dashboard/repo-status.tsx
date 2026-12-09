import { Badge } from "@/components/ui/badge";
import type { IndexStatus } from "@/lib/api";
import { getRepoProgress } from "@/hooks/user-repos";
import type { Repository } from "@/lib/api";

type RepoStatusProps = Pick<
  Repository,
  "indexStatus" | "filesProcessed" | "filesTotal"
>;

const statusLabels: Record<IndexStatus, string> = {
  PENDING: "Not indexed",
  INDEXING: "Indexing",
  READY: "Indexed",
  FAILED: "Failed",
};

export function RepoStatus({
  indexStatus,
  filesProcessed,
  filesTotal,
}: RepoStatusProps) {
  const progress = getRepoProgress({ filesProcessed, filesTotal });

  return (
    <div className="flex min-w-0 flex-col items-start gap-2">
      <Badge
        variant={indexStatus === "FAILED" ? "destructive" : "secondary"}
        aria-live="polite"
      >
        {statusLabels[indexStatus]}
      </Badge>
      {indexStatus === "INDEXING" && (
        <div className="w-full max-w-56 space-y-1">
          <div
            role="progressbar"
            aria-label="Repository indexing progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="h-1.5 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {filesProcessed} of {filesTotal} files
          </p>
        </div>
      )}
      {indexStatus === "READY" && (
        <p className="text-xs text-muted-foreground">
          {filesTotal} {filesTotal === 1 ? "file" : "files"} indexed
        </p>
      )}
    </div>
  );
}
