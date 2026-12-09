"use client";

import { AppShell } from "@/components/layout/app-shell";
import { RequireAuth } from "@/components/providers/require-auth";

export default function DashboardPage() {
  return (
    <RequireAuth>
      <AppShell hideHeader>
        <div className="flex min-h-svh flex-col items-center justify-center gap-4">
          <h1 className="text-2xl font-bold">Welcome to your Dashboard</h1>
          
        </div>
      </AppShell>
    </RequireAuth>
  );
}