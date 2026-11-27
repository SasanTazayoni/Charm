import { NextResponse } from "next/server";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/constants/upload";

export function validateImageFile(file: File): NextResponse | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Invalid file type. Only JPEG, PNG and WebP are allowed." },
      { status: 400 },
    );
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: `File too large. Maximum size is ${MAX_UPLOAD_MB}MB.` },
      { status: 413 },
    );
  }
  return null;
}
