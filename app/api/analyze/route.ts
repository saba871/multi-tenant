import { analyeWithGemini } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        // check auth
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { error: "please sign in" },
                { status: 401 },
            );
        }
        // get request data
        const { documentId, organizationId, analysisType } =
            await request.json();
        if (!documentId || !organizationId) {
            return NextResponse.json(
                {
                    error: "Missing Required Fields",
                },
                { status: 400 },
            );
        }
        // find doc
        const document = await prisma.document.findFirst({
            where: {
                id: documentId,
                organization: {
                    clerkOrgId: organizationId,
                    members: {
                        some: {
                            user: { clerkUserId: userId },
                        },
                    },
                },
            },
        });

        if (!document) {
            return NextResponse.json(
                {
                    error: "Document not found or no access",
                },
                { status: 404 },
            );
        }
        // get content
        const content = document.content || document.name;
        if (!content) {
            return NextResponse.json(
                { error: "Document has no content to analye" },
                { status: 404 },
            );
        }
        // analye usering gemAI
        const summary = await analyeWithGemini(content, analysisType);
        // save res in db
        const updateDocument = await prisma.document.update({
            where: { id: documentId },
            data: {
                aiSummary: summary,
                aiKeywords: ["analyzed"],
                sentiment: analysisType,
            },
        });
        // return respone
        return NextResponse.json({
            success: true,
            summary,
            document: {
                id: updateDocument.id,
                name: updateDocument.name,
                aiSummary: updateDocument.aiSummary,
            },
        });
    } catch (error: any) {
        console.error("error in analyze:", error);
        return NextResponse.json(
            { error: error.message || "Analyzed faield" },
            { status: 500 },
        );
    }
}
