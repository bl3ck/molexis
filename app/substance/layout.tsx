export default function SingleSubstanceLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {

    return (
        <div className="page-container">
            {children}
        </div>
    );
}