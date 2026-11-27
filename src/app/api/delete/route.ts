import { del } from "@vercel/blob";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { PHOTOS_CACHE_TAG } from "@/constants/blob";
import { isAdminRequest } from "@/lib/auth";
import { galleryPathnameFromUrl } from "@/lib/galleryPath";

export async function DELETE(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { url?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const { url } = body;

  if (!url || typeof url !== "string") {
    return NextResponse.json({ error: "No URL provided" }, { status: 400 });
  }

  if (!galleryPathnameFromUrl(url)) {
    return NextResponse.json({ error: "Invalid photo URL" }, { status: 400 });
  }

  try {
    await del(url);
    revalidateTag(PHOTOS_CACHE_TAG, "max");
  } catch (error) {
    console.error("Blob delete failed:", error);
    return NextResponse.json({ error: "Failed to delete photo" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
