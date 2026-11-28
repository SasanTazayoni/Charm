import GalleryGrid from "@/components/GalleryGrid";
import { getPhotos } from "@/lib/photos";

export default async function Gallery() {
  return <GalleryGrid photos={await getPhotos()} />;
}
