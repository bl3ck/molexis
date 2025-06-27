import Logo from "@/features/logo";
import { Button } from "./ui/button";
import { MessageCircleDashed } from "lucide-react";
import Link from "next/link";

export default function Header() {
    return (
        <header className="page-container py-4">
            <div className="flex justify-between items-center align-middle py-4">
                <Logo />
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button asChild size="sm" variant="outline" className="text-sm bg-white">
                        <Link href="mailto:eugenbleck@gmail.com">
                            <MessageCircleDashed className="mr-2 h-5 w-5" />
                            Feature Requests
                        </Link>
                    </Button>
                </div>
            </div>
        </header>
    )
}
