import { galleryPhotos } from "@/data/gallery";
import GalleryHero from "@/features/admin/gallery/galleryhero";

export default function AdminGalleryPage() {
  return (
    <GalleryHero photos={galleryPhotos} />
  );
}
