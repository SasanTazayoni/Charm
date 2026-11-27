import { list } from "@vercel/blob";
import { cacheTag } from "next/cache";
import { NextResponse } from "next/server";
import { GALLERY_PREFIX, PHOTOS_CACHE_TAG } from "@/constants/blob";
import type { Photo } from "@/types/photo";

async function getPhotos(): Promise<Photo[]> {
  "use cache";
  cacheTag(PHOTOS_CACHE_TAG);

  const photos: Photo[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: GALLERY_PREFIX, cursor });
    for (const blob of page.blobs) {
      if (!blob.pathname.endsWith("/")) photos.push({ url: blob.url, pathname: blob.pathname });
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  return photos;
}

export async function GET() {
  try {
    return NextResponse.json(await getPhotos());
  } catch (error) {
    console.error("Listing photos failed:", error);
    return NextResponse.json({ error: "Failed to load photos" }, { status: 500 });
  }
}
