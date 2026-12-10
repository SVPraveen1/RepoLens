import Link from "next/link";
import {
  ArrowRight,
  Check,
  Code2,
  FileCode2,
  GitBranch,
  MessageSquareText,
  Search,
} from "lucide-react";

import { DevPilotIcon } from "@/components/icons/devpilot-icon";
import { GitHubIcon } from "@/components/icons/github-icon";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Search,
    title: "Find your way around",
    description:
      "Index a repository and get a searchable view of its files and code.",
  },
  {
    icon: MessageSquareText,
    title: "Ask about the code",
    description:
      "Ask questions in context and get answers grounded in repository content.",
  },
  {
    icon: FileCode2,
    title: "Follow the sources",
    description:
      "Use file references in responses to trace explanations back to the code.",
  },
];

const steps = [
  {
    number: "01",
    title: "Connect GitHub",
    description: "Choose from repositories your GitHub account can access.",
  },
  {
    number: "02",
    title: "Index a repository",
    description: "Build a searchable code context for the repository you select.",
  },
  {
    number: "03",
    title: "Start exploring",
    description: "Ask a question and follow the answer back to its source files.",
  },
];

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-8 rounded-[2rem] bg-primary/5 blur-3xl" />
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-foreground/5">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <GitBranch className="size-4" />
            </div>
            <div>
              <p className="text-sm font-semibold">Repository overview</p>
              <p className="text-xs text-muted-foreground">acme / storefront</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Indexed
          </span>
        </div>

        <div className="grid min-h-[310px] md:grid-cols-[0.85fr_1.15fr]">
          <div className="border-b border-border p-4 md:border-b-0 md:border-r">
            <p className="mb-3 px-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Files
            </p>
            <div className="space-y-1 text-sm">
              <div className="flex items-center gap-2 rounded-md bg-muted px-2.5 py-2 font-medium">
                <Code2 className="size-4 text-primary" />
                src
              </div>
              <div className="ml-4 flex items-center gap-2 rounded-md px-2.5 py-2 text-muted-foreground">
                <FileCode2 className="size-4" />
                app.tsx
              </div>
              <div className="ml-4 flex items-center gap-2 rounded-md px-2.5 py-2 text-muted-foreground">
                <FileCode2 className="size-4" />
                routes.ts
              </div>
              <div className="flex items-center gap-2 rounded-md px-2.5 py-2 text-muted-foreground">
                <Code2 className="size-4" />
                tests
              </div>
              <div className="flex items-center gap-2 rounded-md px-2.5 py-2 text-muted-foreground">
                <FileCode2 className="size-4" />
                README.md
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 p-5">
            <div>
              <div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
                <MessageSquareText className="size-4" />
                Repository chat
              </div>
              <div className="ml-auto max-w-[90%] rounded-xl bg-muted px-3.5 py-3 text-sm leading-6">
                Where are the API routes defined?
              </div>
              <div className="mt-4 flex gap-3 text-sm leading-6">
                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Code2 className="size-4" />
                </div>
                <div>
                  <p className="text-muted-foreground">
                    Routes are registered in the application entry point and
                    grouped by feature.
                  </p>
                  <div className="mt-3 inline-flex items-center gap-2 rounded-md border border-border px-2.5 py-1.5 text-xs text-foreground">
                    <FileCode2 className="size-3.5 text-primary" />
                    src/routes.ts
                    <span className="text-muted-foreground">L12–28</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-xs text-muted-foreground">
              <Search className="size-4" />
              Ask a question about this repository
              <ArrowRight className="ml-auto size-4" />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-border bg-muted/40 px-5 py-3 text-xs text-muted-foreground">
          <Check className="size-3.5 text-primary" />
          Answers linked to repository files
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-svh overflow-hidden bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <DevPilotIcon className="size-8 rounded-lg" />
            <span className="text-base font-semibold tracking-tight">
              RepoLens
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-7 text-sm text-muted-foreground md:flex"
          >
            <Link className="transition-colors hover:text-foreground" href="#features">
              Features
            </Link>
            <Link className="transition-colors hover:text-foreground" href="#workflow">
              How it works
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <ModeToggle />
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex")}
            >
              Connect GitHub
              <ArrowRight />
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 md:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 lg:px-8 lg:py-28">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <GitBranch className="size-3.5 text-primary" />
            A clearer view of your codebase
          </div>
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-[3.65rem]">
            Understand a repository before you change it.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            RepoLens helps you explore unfamiliar code. Connect GitHub, index a
            repository, and ask questions with answers tied back to source files.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className={cn(buttonVariants({ size: "lg" }), "gap-2")}
            >
              <GitHubIcon className="size-4" />
              Continue with GitHub
              <ArrowRight />
            </Link>
            <Link
              href="#features"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              Explore features
            </Link>
          </div>
          <p className="mt-5 text-xs text-muted-foreground">
            Your GitHub repositories stay connected to your account.
          </p>
        </div>

        <ProductPreview />
      </section>

      <section id="features" className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-primary">Explore with context</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Built around the work of understanding code.
            </h2>
            <p className="mt-4 leading-7 text-muted-foreground">
              Move from a repository you haven’t seen before to a useful,
              source-linked explanation.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-xl border border-border bg-card p-6"
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-5 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="workflow" className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="text-sm font-medium text-primary">How it works</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              From GitHub to understanding, in a few steps.
            </h2>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {steps.map((step) => (
              <div key={step.number} className="grid gap-3 py-5 sm:grid-cols-[4rem_1fr]">
                <span className="font-mono text-sm text-primary">{step.number}</span>
                <div>
                  <h3 className="font-medium">{step.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 lg:px-8 lg:pb-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-muted/30 p-7 sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Start with a repository you know.
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Connect your GitHub account and explore your first codebase with
              RepoLens.
            </p>
          </div>
          <Link
            href="/login"
            className={cn(buttonVariants({ size: "lg" }), "shrink-0")}
          >
            Connect GitHub
            <ArrowRight />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <Link href="/" className="flex items-center gap-2 font-medium text-foreground">
            <DevPilotIcon className="size-6 rounded-md" />
            RepoLens
          </Link>
          <p>Explore your repositories with more context.</p>
          <Link className="transition-colors hover:text-foreground" href="/login">
            Sign in
          </Link>
        </div>
      </footer>
    </main>
  );
}
