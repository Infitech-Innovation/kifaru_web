import ContactPage from '@/features/web/contactpage'
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Contact Us", "Contact Kifaru Impact Retreat to ask about our properties, plan a stay or learn more about our retreats.", "/contact");

export default function page() {
    return <ContactPage />
}
