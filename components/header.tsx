import Logo from "@/features/logo";
import { Button } from "./ui/button";
import { MessageCircleDashed } from "lucide-react";
import Link from "next/link";

export default function Header() {
    return (
        <header className="page-container py-4">
            <div className="flex justify-between items-center gap-8 align-middle py-4">
                <Logo />
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button asChild size="sm" variant="outline" className="text-xs sm:text-sm bg-white">
                        <Link href="mailto:eugenbleck@gmail.com">
                            <MessageCircleDashed className="mr-0 md:mr-2 h-5 w-5" />
                            <span className="hidden md:inline">Feature Requests</span>
                        </Link>
                    </Button>
                </div>
            </div>
        </header>
    )
}
