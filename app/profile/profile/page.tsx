import ViewProfile from "@/features/profile/viewprofile";
import ProfileNavbar from "@/components/layout/profilenavbar";

export default function ViewProfilepage() {
    return (
        <div className="min-h-screen bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)]">
            <ProfileNavbar active="profile" />
            <ViewProfile />
        </div>
    )
}
