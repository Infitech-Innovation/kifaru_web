import AboutPage from "@/features/web/aboutpage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("About Us", "Learn about the people, purpose and philosophy behind Kifaru Impact Retreat and its distinctive stays.", "/about");

export default function Page() {
  return <AboutPage />;
}
