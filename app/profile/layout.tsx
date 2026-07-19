import ProfileAuthGate from "@/components/auth/ProfileAuthGate";

export default function Layout({ children }: { children: React.ReactNode }) {

    return (
        <ProfileAuthGate>{children}</ProfileAuthGate>
    );
}
