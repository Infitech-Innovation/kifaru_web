import { galleryPhotos } from "@/data/gallery";
import GalleryPage from "@/features/admin/gallery/gallery";

export default function Page() {
    return <GalleryPage photos={galleryPhotos} />;
}