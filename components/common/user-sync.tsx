import { syncUserToDatabase } from "@/lib/sync-user";

export default async function UserSync() {
  await syncUserToDatabase();

  return null;
}
