import AdminSidebar from "@/components/layout/adminsidebar";

export default function Layout({ children }: { children: React.ReactNode }) {

    return (
        <div className="flex min-h-screen bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)] max-lg:flex-col">
            <AdminSidebar />
            <main className="min-w-0 flex-1 p-8 max-sm:p-4">{children}</main>
        </div>
    );
}
