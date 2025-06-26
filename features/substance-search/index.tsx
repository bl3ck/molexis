'use client';

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Compound } from "pubchem";
import { useState } from "react";

export default function SubstanceSearch() {
    const [query, setQuery] = useState("");
    const handleAnalyze = async () => {
        if (!query) return;

        const compound = await Compound.fromSmiles('CCCCCBr');
        console.log("Compound data:", compound);

        const response = await fetch(`/api/substance/${query}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) {
            console.error("Failed to analyze substance:", response.statusText);
            return;
        }

        const data = await response.json();
        console.log("Substance data:", data);
    };
    return (
        <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
                placeholder="Enter SMILES, PubChem CID, or Molecule Name (e.g., 'CCO', '702', 'ethanol')"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10"
                onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            />
        </div>
    )
}