import AdminSidebar from "@/components/layout/adminsidebar";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {

    return (
        <div className="admin-theme flex min-h-screen bg-[var(--kifaru-background)] text-[var(--kifaru-primary)] max-lg:flex-col">
            <AdminSidebar />
            <main className="admin-content min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
    );
}
