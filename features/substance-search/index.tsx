'use client';

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState } from "react";
import MoleculeStructure from "../molecular-structure";
import { Compound } from "pubchem";
import { isInchiKey, isLikelySmiles, isName, isPubChemCID } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default function SubstanceSearch() {
    const [query, setQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [substanceData, setSubstanceData] = useState<any>(null);

    const exampleCompounds = [
        { name: "LiPF6", smiles: "F[P-](F)(F)(F)(F)F.[Li+]", description: "Lithium hexafluorophosphate" },
        { name: "EC", smiles: "C1COC(=O)O1", description: "Ethylene carbonate" },
        { name: "DMC", smiles: "COC(=O)OC", description: "Dimethyl carbonate" },
        { name: "LiBF4", smiles: "F[B-](F)(F)F.[Li+]", description: "Lithium tetrafluoroborate" },
        { name: "EMC", smiles: "CCOC(=O)OC", description: "Ethyl methyl carbonate" },
        { name: "PC", smiles: "CC1COC(=O)O1", description: "Propylene carbonate" },
    ]

    const handleAnalyze = async () => {
        if (!query.trim()) return
        console.log("Analyzing substance:", query.trim());

        setIsLoading(true)
        const trimmedQuery = query.trim();

        let compound: Compound | undefined;

        try {
            if (isInchiKey(trimmedQuery)) {
                console.log("Detected InChIKey:", trimmedQuery);
                compound = await Compound.fromInchiKey(trimmedQuery);
            } else {
                // Try SMILES first since it's more strict and less likely to falsely succeed
                try {
                    console.log("Trying as SMILES:", trimmedQuery);
                    compound = await Compound.fromSmiles(trimmedQuery);
                } catch (smilesError) {
                    console.log("Not valid SMILES. Trying as name.");
                    compound = await Compound.fromName(trimmedQuery);
                }
            }
        } catch (error) {
            console.error("No compound found:", error);
            setIsLoading(false);
            return;
        }

        console.log("Compound data:", compound);
        if (!compound) {
            console.error("Failed to retrieve compound data.");
            setIsLoading(false);
            return;
        }
        const compoundData = await compound.getData();
        setSubstanceData(compoundData.getSMILES());
        console.log("Compound data:", compoundData, substanceData);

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
        setIsLoading(false);
    };

    // Clear search
    const handleClearSearch = () => {
        setQuery("");
    };

    return (
        <div className="max-w-xl mx-auto space-y-4">
            <div className="flex-1">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground size-4" />
                    <Input
                        placeholder="Enter SMILES, PubChem CID, or Molecule Name (e.g., 'CCO', '702', 'ethanol')"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="px-10 py-5 rounded-full"
                        onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
                    />
                    {query && (
                        <button onClick={handleClearSearch} className="absolute right-3 top-1/2 transform -translate-y-1/2 ">
                            <svg
                                className="size-4 text-gray-400"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    )}
                </div>
                <div className="mt-4 max-w-md mx-auto gap-1 flex text-center justify-center flex-wrap">
                    {exampleCompounds.map((compound) => (
                        <Badge onClick={() => setQuery(compound.smiles)} key={compound.smiles}>{compound.smiles}</Badge>
                    ))}
                </div>
            </div>
            <div>
                {isLoading ? (
                    <p className="text-muted-foreground">Analyzing...</p>
                ) : (
                    <>
                        <MoleculeStructure
                            structure={query}
                            id="smiles" />
                        {substanceData && (
                            <div className="mt-4">
                                <h2 className="text-lg font-semibold">Substance Data</h2>
                                <pre className="bg-gray-50 p-4 rounded-md">
                                    {JSON.stringify(substanceData, null, 2)}
                                </pre>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}