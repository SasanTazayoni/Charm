import { GALLERY_PREFIX } from "@/constants/blob";

const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";
const MAX_NAME_LENGTH = 100;

function toSafeSegment(value: string): string {
  return value
    .replace(/đ/g, "dj")
    .replace(/Đ/g, "Dj")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function toGalleryPathname(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  const base = dot > 0 ? fileName.slice(0, dot) : fileName;
  const extension = dot > 0 ? toSafeSegment(fileName.slice(dot + 1)).toLowerCase() : "";
  const safeBase = toSafeSegment(base).slice(0, MAX_NAME_LENGTH) || "photo";
  return `${GALLERY_PREFIX}${extension ? `${safeBase}.${extension}` : safeBase}`;
}

export function galleryPathnameFromUrl(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(BLOB_HOST_SUFFIX)) return null;

  let pathname: string;
  try {
    pathname = decodeURIComponent(parsed.pathname.slice(1));
  } catch {
    return null;
  }

  const isInsideGallery =
    pathname.startsWith(GALLERY_PREFIX) &&
    pathname.length > GALLERY_PREFIX.length &&
    !pathname.split("/").includes("..");
  return isInsideGallery ? pathname : null;
}
