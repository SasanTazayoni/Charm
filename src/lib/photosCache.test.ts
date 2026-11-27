import { describe, it, expect, vi } from "vitest";
import { revalidateTag } from "next/cache";
import { expirePhotosCache } from "./photosCache";
import { PHOTOS_CACHE_TAG } from "@/constants/blob";

vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

describe("expirePhotosCache", () => {
  it("expires the photo list immediately so deleted or replaced names are freed on the next request", () => {
    expirePhotosCache();
    expect(revalidateTag).toHaveBeenCalledExactlyOnceWith(PHOTOS_CACHE_TAG, { expire: 0 });
  });
});
