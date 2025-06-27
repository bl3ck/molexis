import Logo from "@/features/logo";
import { Button } from "./ui/button";
import { MessageCircleDashed } from "lucide-react";

export default function Header() {
    return (
        <header className="page-container py-4">
            <div className="flex justify-between items-center align-middle py-4">
                <Logo />
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button size="sm" variant="outline" className="text-sm bg-white">
                        <MessageCircleDashed className="mr-2 h-5 w-5" />
                        Share Feedback
                    </Button>
                </div>
            </div>
        </header>
    )
}
