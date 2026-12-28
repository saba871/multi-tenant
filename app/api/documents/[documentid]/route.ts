import { deleteToBlob } from "@/lib/blob";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
interface RouteParams {
  params: Promise<{ documentId: string }>;
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { documentId } = await params;
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    // get document with organization informtion
    const docuemnt = await prisma.document.findUnique({
      where: { id: documentId },
      include: {
        organization: {
          include: {
            memberships: {
              where: {
                user: { clerkUserId: userId },
              },
            },
          },
        },
      },
    });

    if (!docuemnt) {
      return NextResponse.json(
        { error: "Document not found or no access" },
        { status: 401 },
      );
    }

    if (docuemnt.organization.memberships.length === 0) {
      return NextResponse.json(
        { error: "You do not have permission to delete this document" },
        { status: 403 },
      );
    }

    // Delete file from vercel blob if exsits
    if (docuemnt.fileUrl) {
      try {
        await deleteToBlob(docuemnt.fileUrl);
      } catch (error) {
        console.log("Failed to delete from blob:", error);
      }
    }

    // delete from db
    await prisma.document.delete({
      where: { id: documentId },
    });

    return NextResponse.json({
      success: true,
      message: "Document added successfully",
    });
  } catch (error: any) {
    console.error("delete document error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
