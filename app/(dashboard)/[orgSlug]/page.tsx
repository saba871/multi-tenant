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
import { FileText, Users, ArrowRight, Sparkles } from "lucide-react";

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

  // Get organization with stats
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            {organization.name || organization.slug}
          </h1>
          <p className="text-gray-600">
            Organization overview and recent documents
          </p>
        </div>

        <Link href={`/${orgSlug}/documents`}>
          <Button className="gap-2">
            Go to Documents
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Documents
            </CardTitle>
            <FileText className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {organization._count.documents}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {organization._count.memberships}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Recent Analyzed
            </CardTitle>
            <Sparkles className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {organization.documents.filter((d) => d.aiSummary).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Documents */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Documents</CardTitle>
          <CardDescription>
            Latest uploads in {organization.name || organization.slug}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {organization.documents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No documents uploaded yet.{" "}
              <Link
                href={`/${orgSlug}/documents`}
                className="text-blue-600 hover:underline"
              >
                Upload your first document
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {organization.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium">
                        {doc.name || "Untitled Document"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {doc.aiSummary ? "Analyzed" : "Pending analysis"}
                      </p>
                    </div>
                  </div>
                  <Link href={`/${orgSlug}/documents`}>
                    <Button variant="ghost" size="sm">
                      View
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
