import { revalidateTag } from "next/cache";
import { PHOTOS_CACHE_TAG } from "@/constants/blob";

export function expirePhotosCache() {
  revalidateTag(PHOTOS_CACHE_TAG, { expire: 0 });
}
