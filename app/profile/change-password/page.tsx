import ProfileNavbar from "@/components/layout/profilenavbar";
import ChangePasswordPage from "@/features/profile/changepasswordpage";

export default function ProfileChangePasswordPage() {
  return (
    <div className="min-h-screen bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)]">
      <ProfileNavbar active="profile" />
      <ChangePasswordPage />
    </div>
  );
}
