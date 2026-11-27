import { put, del, type PutBlobResult } from "@vercel/blob";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { PHOTOS_CACHE_TAG } from "@/constants/blob";
import { isAdminRequest } from "@/lib/auth";
import { isBlobAlreadyExistsError } from "@/lib/blobErrors";
import { galleryPathnameFromUrl, toGalleryPathname } from "@/lib/galleryPath";
import { readFormData } from "@/lib/readFormData";
import { validateImageFile } from "@/lib/validateImageFile";

const replaceFailed = () =>
  NextResponse.json({ error: "Failed to replace photo" }, { status: 500 });

export async function PUT(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await readFormData(request);
  if (!formData) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const file = formData.get("file");
  const url = formData.get("url");
  if (!(file instanceof File) || typeof url !== "string" || !url) {
    return NextResponse.json({ error: "Missing file or URL" }, { status: 400 });
  }

  const oldPathname = galleryPathnameFromUrl(url);
  if (!oldPathname) {
    return NextResponse.json({ error: "Invalid photo URL" }, { status: 400 });
  }

  const validationError = validateImageFile(file);
  if (validationError) return validationError;

  const pathname = toGalleryPathname(file.name);
  let blob: PutBlobResult;
  try {
    blob = await put(pathname, file, {
      access: "public",
      addRandomSuffix: pathname === oldPathname,
    });
  } catch (error) {
    if (isBlobAlreadyExistsError(error)) {
      return NextResponse.json({ error: "A photo with that name already exists" }, { status: 409 });
    }
    console.error("Blob replace upload failed:", error);
    return replaceFailed();
  }

  try {
    await del(url);
  } catch (error) {
    console.error("Deleting the replaced photo failed, rolling back:", error);
    const rolledBack = await del(blob.url).then(
      () => true,
      (rollbackError) => {
        console.error("Rolling back the new photo failed:", rollbackError);
        return false;
      },
    );
    if (!rolledBack) revalidateTag(PHOTOS_CACHE_TAG, "max");
    return replaceFailed();
  }

  revalidateTag(PHOTOS_CACHE_TAG, "max");
  return NextResponse.json(blob);
}
