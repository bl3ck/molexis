import { SubstanceProvider } from "@/context/substance-context";

export default function AppProviders({ children,
}: Readonly<{
    children: React.ReactNode;
}>) {

    return (
        <SubstanceProvider>
            {children}
        </SubstanceProvider>
    );
}