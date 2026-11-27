import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";

export function GET(request: NextRequest) {
  return new NextResponse(null, {
    status: isAdminRequest(request) ? 204 : 401,
    headers: { "Cache-Control": "no-store" },
  });
}
