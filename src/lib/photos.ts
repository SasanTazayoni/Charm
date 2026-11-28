import { list } from "@vercel/blob";
import { cacheLife, cacheTag } from "next/cache";
import { GALLERY_PREFIX, PHOTOS_CACHE_TAG } from "@/constants/blob";
import type { Photo } from "@/types/photo";

async function listAllPhotos(): Promise<Photo[]> {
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

export async function getPhotos(): Promise<Photo[] | null> {
  "use cache";
  cacheTag(PHOTOS_CACHE_TAG);

  try {
    const photos = await listAllPhotos();
    cacheLife("hours");
    return photos;
  } catch (error) {
    console.error("Listing photos failed:", error);
    cacheLife("minutes");
    return null;
  }
}
