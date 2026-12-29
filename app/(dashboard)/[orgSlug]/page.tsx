import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FileText,
  Users,
  ArrowRight,
  Sparkles,
  Upload,
  CheckCircle2,
  Clock,
} from "lucide-react";

export const instant = false;

interface OrgDashboardPageProps {
  params: Promise<{
    orgSlug: string;
  }>;
}

export default async function OrgDashboardPage({
  params,
}: OrgDashboardPageProps) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const { orgSlug } = await params;

  const organization = await prisma.organization.findUnique({
    where: { slug: orgSlug },
    include: {
      _count: {
        select: {
          documents: true,
          memberships: true,
        },
      },
      documents: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  if (!organization) {
    notFound();
  }

  const membership = await prisma.organizationMember.findFirst({
    where: {
      organizationId: organization.id,
      user: { clerkUserId: userId },
    },
  });

  if (!membership) {
    redirect("/select-org");
  }

  const analyzedDocsCount = await prisma.document.count({
    where: { organizationId: organization.id, aiSummary: { not: null } },
  });

  const orgName = organization.name || organization.slug;

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{orgName}</h1>
          <p className="text-sm text-muted-foreground">
            Organization overview and recent document activity
          </p>
        </div>

        <Link href={`/${orgSlug}/documents`}>
          <Button className="gap-2 w-fit shadow-sm">
            Go to Documents
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="transition-all hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Documents
            </CardTitle>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <FileText className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-3xl font-bold tracking-tight">
                {organization._count.documents}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Uploaded in this workspace
              </p>
            </div>
            <Link
              href={`/${orgSlug}/documents`}
              className="inline-flex items-center text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              View Documents
              <ArrowRight className="ml-1 h-3 w-3" />
            </Link>
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Team Members
            </CardTitle>
            <div className="p-2 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <Users className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-3xl font-bold tracking-tight">
                {organization._count.memberships}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Active collaborators
              </p>
            </div>
            <Link
              href={`/${orgSlug}/team`}
              className="inline-flex items-center text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
            >
              View Team
              <ArrowRight className="ml-1 h-3 w-3" />
            </Link>
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              AI Analyzed
            </CardTitle>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                {analyzedDocsCount}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Documents with AI summaries
              </p>
            </div>
            <Link
              href={`/${orgSlug}/documents`}
              className="inline-flex items-center text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Browse Summaries
              <ArrowRight className="ml-1 h-3 w-3" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent Documents */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Documents</CardTitle>
            <CardDescription className="mt-1">
              Latest uploads in {orgName}
            </CardDescription>
          </div>
          {organization.documents.length > 0 && (
            <Link href={`/${orgSlug}/documents`}>
              <Button variant="outline" size="sm">
                View All
              </Button>
            </Link>
          )}
        </CardHeader>

        <CardContent>
          {organization.documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-4 rounded-xl border border-dashed bg-muted/30">
              <div className="p-3 rounded-full bg-muted mb-4">
                <Upload className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-base mb-1">No documents yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm mb-5">
                Upload your first document to start generating AI summaries and
                insights for your team.
              </p>
              <Link href={`/${orgSlug}/documents`}>
                <Button className="gap-2">
                  <Upload className="h-4 w-4" />
                  Upload your first document
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y rounded-lg border overflow-hidden">
              {organization.documents.map((doc) => {
                const isAnalyzed = Boolean(doc.aiSummary);
                return (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-4 bg-card hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="p-2 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">
                          {doc.name || "Untitled Document"}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {isAnalyzed ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="h-3 w-3" />
                              Analyzed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400">
                              <Clock className="h-3 w-3" />
                              Pending analysis
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <Link
                      href={`/${orgSlug}/documents`}
                      className="shrink-0 ml-4"
                    >
                      <Button variant="ghost" size="sm">
                        View
                        <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
