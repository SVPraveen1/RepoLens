import { LanguageIcon } from "@/components/icons/language-icon";
import { cn } from "@/lib/utils";

type LanguageBadgeProps = {
  language: string | null;
  className?: string;
  showLabel?: boolean;
  iconSize?: "sm" | "md" | "lg";
};

const iconSizes = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
};

export function getLanguageLabel(language: string) {
  const normalized = language.trim().toLowerCase();
  const labels: Record<string, string> = {
    js: "JavaScript",
    javascript: "JavaScript",
    ts: "TypeScript",
    typescript: "TypeScript",
    py: "Python",
    python: "Python",
    "c++": "C++",
    csharp: "C#",
    "c#": "C#",
  };

  return labels[normalized] ?? language;
}

export function LanguageBadge({
  language,
  className,
  showLabel = true,
  iconSize = "md",
}: LanguageBadgeProps) {
  if (!language?.trim()) {
    return null;
  }

  return (
    <span
      className={cn("inline-flex items-center gap-2", className)}
      title={getLanguageLabel(language)}
    >
      <LanguageIcon
        language={language}
        className={cn("shrink-0", iconSizes[iconSize])}
      />
      {showLabel && (
        <span className="text-sm text-muted-foreground">
          {getLanguageLabel(language)}
        </span>
      )}
    </span>
  );
}
