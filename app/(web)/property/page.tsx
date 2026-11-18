import PropertyPage from "@/features/web/propertypage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Our Retreats", "Explore Kifaru Impact Retreat properties and find a distinctive destination for your next stay.", "/property");

export default function Page() {
  return <PropertyPage />;
}
