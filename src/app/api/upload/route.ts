import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { expirePhotosCache } from "@/lib/photosCache";
import { isBlobAlreadyExistsError } from "@/lib/blobErrors";
import { toGalleryPathname } from "@/lib/galleryPath";
import { readFormData } from "@/lib/readFormData";
import { validateImageFile } from "@/lib/validateImageFile";

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await readFormData(request);
  if (!formData) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const validationError = validateImageFile(file);
  if (validationError) return validationError;

  try {
    const blob = await put(toGalleryPathname(file.name), file, { access: "public" });
    expirePhotosCache();
    return NextResponse.json(blob);
  } catch (error) {
    if (isBlobAlreadyExistsError(error)) {
      return NextResponse.json({ error: "A photo with that name already exists" }, { status: 409 });
    }
    console.error("Blob upload failed:", error);
    return NextResponse.json({ error: "Failed to upload photo" }, { status: 500 });
  }
}
