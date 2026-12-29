import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "./prisma";

export async function syncUserToDatabase() {
    try {
        const clerkUser = await currentUser();
        if (!clerkUser) {
            return null;
        }
        const email = clerkUser.emailAddresses[0]?.emailAddress || "";
        const name =
            `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim();

        // check if user in db
        let dbUser = await prisma.user.findUnique({
            where: { clerkUserId: clerkUser.id },
        });

        if (dbUser) {
            // update user
            dbUser = await prisma.user.update({
                where: { id: dbUser.id },
                data: { email, name: name || dbUser.name },
            });
        } else {
            // create user
            dbUser = await prisma.user.create({
                data: {
                    clerkUserId: clerkUser.id,
                    email,
                    name: name || "User",
                },
            });
            console.log(`new user created: ${email}`);
        }
        return dbUser;
    } catch (error) {
        console.log("Error asyncing user from clerk:", error);
        throw error;
    }
}
