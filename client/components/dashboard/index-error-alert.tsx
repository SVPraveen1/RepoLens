import { AlertCircle } from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";

export function IndexErrorAlert({
  message,
  repositoryName,
  title,
}: {
  message: string | null;
  repositoryName?: string;
  title?: string;
}) {
  if (!message) {
    return null;
  }

  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertTitle>
        {title ??
          (repositoryName
          ? `Could not index ${repositoryName}`
          : "Repository indexing failed")}
      </AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
