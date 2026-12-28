import { put, del } from "@vercel/blob";

function getBlobToken() {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN is missing in environment variables",
    );
  }
  return token;
}

export async function uploadToBlob(
  file: File,
  organizationId: string,
  userId: string,
): Promise<{ url: string; pathname: string }> {
  try {
    const token = getBlobToken();
    const safeName = file.name
      .replace(/\s+/g, "-")
      .replace(/[^a-zA-Z0-9._-]/g, "");
    const filename = `${Date.now()}-${safeName || "document"}`;
    const pathname = `org-${organizationId}/user-${userId}/${filename}`;

    const blob = await put(pathname, file, {
      access: "private",
      token,
    });

    return { url: blob.url, pathname: blob.pathname };
  } catch (error) {
    console.error("Blob upload error:", error);
    throw error instanceof Error ? error : new Error("Failed to upload file");
  }
}

export async function deleteToBlob(url: string): Promise<void> {
  try {
    const token = getBlobToken();
    await del(url, { token });
  } catch (error) {
    console.error("Blob delete error:", error);
    throw error instanceof Error ? error : new Error("Failed to delete file");
  }
}
