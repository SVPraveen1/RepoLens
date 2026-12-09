"use client";

import { GitHubIcon } from "@/components/icons/github-icon";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-auth";

export function SettingsDashboard() {
  const { data: user, isPending } = useCurrentUser();
  const name = user?.displayName?.toString() || "GitHub user";
  const username = user?.githubUsername?.toString() || "Unknown";
  const avatarUrl = user?.avatarUrl ? String(user.avatarUrl) : undefined;

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 md:p-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
        <p className="text-sm text-muted-foreground">
          View your account connection details.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>GitHub account</CardTitle>
          <CardDescription>
            DevPilot uses your connected GitHub account to list your repositories.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <Avatar size="lg">
                {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
                <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{name}</p>
                <p className="truncate text-sm text-muted-foreground">
                  @{username}
                </p>
              </div>
              <Badge variant="secondary">
                <GitHubIcon className="size-3" data-icon="inline-start" />
                Connected
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
