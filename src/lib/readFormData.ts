import type { NextRequest } from "next/server";

export async function readFormData(request: NextRequest): Promise<FormData | null> {
  try {
    return await request.formData();
  } catch {
    return null;
  }
}
