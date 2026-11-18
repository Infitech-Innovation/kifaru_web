export default function Layout({ children }: { children: React.ReactNode }) {

    return (
        <div>{children}</div>
    );
}
export const metadata = { title: "Your Profile", robots: { index: false, follow: false } };

