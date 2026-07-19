import MyPaymentsPage from "@/features/profile/paymentspage";
import ProfileNavbar from "@/components/layout/profilenavbar";

export default function PaymentPage() {
    return (
        <div className="min-h-screen bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)]">
            <ProfileNavbar active="payments" />
            <MyPaymentsPage />
        </div>
    )
}
