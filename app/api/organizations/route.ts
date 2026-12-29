import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }

        const body = await request.json();
        const { clerkOrgId, name, slug } = body;

        if (!clerkOrgId || !name) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 },
            );
        }

        // Check if organization already exists
        const existingOrganization = await prisma.organization.findUnique({
            where: { clerkOrgId },
        });

        if (existingOrganization) {
            return NextResponse.json({
                success: true,
                organization: existingOrganization,
                message: "Organization already exists",
            });
        }

        // Find user
        const user = await prisma.user.findUnique({
            where: { clerkUserId: userId },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 },
            );
        }

        // Create organization
        const organization = await prisma.organization.create({
            data: {
                clerkOrgId,
                name,
                slug: slug || name.toLowerCase().trim().replace(/\s+/g, "-"),
            },
        });

        // Create organization member
        await prisma.organizationMember.create({
            data: {
                userId: user.id,
                organizationId: organization.id,
                role: "owner",
            },
        });

        return NextResponse.json({
            success: true,
            organization,
            message: "Organization created successfully",
        });
    } catch (error: any) {
        console.error("Error in organizations POST:", error);

        return NextResponse.json(
            {
                error: error.message || "Failed to create organization",
            },
            { status: 500 },
        );
    }
}
