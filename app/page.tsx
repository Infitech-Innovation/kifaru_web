import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import HomePage from "@/features/web/homepage";
import { siteUrl } from "@/lib/seo";

export const metadata = {
  ...(siteUrl && { alternates: { canonical: siteUrl } }),
};

export default function Page() {
  return (
    <>
      <Navbar />
      <HomePage />
      <Footer />
    </>
  );
}
