'use client';

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X, Loader2 } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { useSubstanceContext } from "@/context/substance-context";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Compound } from "pubchem";

type SearchMode = 'smiles' | 'name' | 'cid';

interface CompoundExample {
    name: string;
    smiles: string;
    description: string;
}

export default function SubstanceSearch() {
    const [query, setQuery] = useState("");
    const debouncedQuery = useDebounce(query, 800); // Increased debounce for better UX
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [detectedMode, setDetectedMode] = useState<SearchMode | null>(null);
    const router = useRouter();
    const { updateSubstance } = useSubstanceContext() as {
        updateSubstance: (data: any) => void;
    };

    const exampleCompounds: CompoundExample[] = [
        { name: "Ethanol", smiles: "CCO", description: "Ethanol (ethyl alcohol)" },
        { name: "Cubane", smiles: "C1CCCCC1", description: "Cubane" },
        { name: "Glucose", smiles: "C(C1C(C(C(C(O1)O)O)O)O)O", description: "Glucose (dextrose)" },
        { name: "Aspirin", smiles: "CC(=O)OC1=CC=CC=C1C(=O)O", description: "Aspirin (acetylsalicylic acid)" },
        { name: "LiPF6", smiles: "F[P-](F)(F)(F)(F)F.[Li+]", description: "Lithium hexafluorophosphate" },
        { name: "EC", smiles: "C1COC(=O)O1", description: "Ethylene carbonate" },
        { name: "DMC", smiles: "COC(=O)OC", description: "Dimethyl carbonate" },
        { name: "LiBF4", smiles: "F[B-](F)(F)F.[Li+]", description: "Lithium tetrafluoroborate" },
        { name: "EMC", smiles: "CCOC(=O)OC", description: "Ethyl methyl carbonate" },
        { name: "PC", smiles: "CC1COC(=O)O1", description: "Propylene carbonate" },
    ];

    // Enhanced input validation
    const detectInputType = useCallback((input: string): SearchMode => {
        const trimmed = input.trim();
        
        // Check if it's a numeric CID
        if (/^\d+$/.test(trimmed)) {
            return 'cid';
        }
        
        // Check if it looks like SMILES (contains chemical notation)
        if (/^[A-Za-z0-9@+\-\[\]\(\)=#$\\/%.]+$/.test(trimmed) && 
            /[A-Z][a-z]?|\[|\]|\(|\)|=|#/.test(trimmed)) {
            return 'smiles';
        }
        
        // Default to name search
        return 'name';
    }, []);

    // Get name from SMILES using backend API
    const getNameFromSmiles = async (smiles: string): Promise<string | null> => {
        try {
            const response = await fetch(`/api/smiles-to-name/${encodeURIComponent(smiles)}`);
            if (!response.ok) throw new Error('API request failed');
            const data = await response.json();
            return data?.name || null;
        } catch (error) {
            console.error('Error getting name from SMILES:', error);
            return null;
        }
    };

    // Get compound data from name using PubChem
    const getCompoundFromName = async (name: string) => {
        try {
            const compound = await Compound.fromName(name);
            return compound;
        } catch (error) {
            console.error('Error getting compound from name:', error);
            return null;
        }
    };

    // Get compound data from CID using PubChem
    const getCompoundFromCID = async (cid: string) => {
        try {
            const compound = await Compound.fromCID(parseInt(cid));
            return compound;
        } catch (error) {
            console.error('Error getting compound from CID:', error);
            return null;
        }
    };

    // Main search handler
    const handleSearch = async (searchQuery?: string) => {
        const searchTerm = searchQuery || query.trim();
        if (!searchTerm) return;

        setError(null);
        setIsLoading(true);
        
        const inputType = detectInputType(searchTerm);
        setDetectedMode(inputType);

        try {
            let result = null;
            let substanceData = null;

            switch (inputType) {
                case 'smiles':
                    const name = await getNameFromSmiles(searchTerm);
                    if (name) {
                        substanceData = { smiles: searchTerm, name };
                        result = name;
                    }
                    break;
                    
                case 'cid':
                    const compoundFromCID = await getCompoundFromCID(searchTerm);
                    if (compoundFromCID) {
                        // Extract relevant data from compound object
                        substanceData = { 
                            cid: searchTerm, 
                            name: compoundFromCID.iupacName || `CID ${searchTerm}`,
                            compound: compoundFromCID
                        };
                        result = substanceData.name;
                    }
                    break;
                    
                case 'name':
                default:
                    const compoundFromName = await getCompoundFromName(searchTerm);
                    if (compoundFromName) {
                        substanceData = { 
                            name: searchTerm,
                            compound: compoundFromName
                        };
                        result = searchTerm;
                    }
                    break;
            }

            if (result && substanceData) {
                updateSubstance(substanceData);
                // Use a more URL-friendly encoding
                const encodedName = encodeURIComponent(result).replace(/[!'()*]/g, (c) => {
                    return '%' + c.charCodeAt(0).toString(16);
                });
                router.push(`/substance/${encodedName}`);
            } else {
                setError(`Could not find compound using ${inputType.toUpperCase()} search. Try a different search term or method.`);
            }
        } catch (error) {
            console.error('Search error:', error);
            setError('An error occurred during search. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Auto-search on debounced query change
    useEffect(() => {
        if (debouncedQuery && debouncedQuery.length >= 2) {
            handleSearch(debouncedQuery);
        } else {
            setDetectedMode(null);
            setError(null);
        }
    }, [debouncedQuery]);

    const handleClearSearch = () => {
        setQuery("");
        setDetectedMode(null);
        setError(null);
    };

    const handleExampleClick = (compound: CompoundExample) => {
        setQuery(compound.smiles);
        // Immediately search when clicking an example
        handleSearch(compound.smiles);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && query.trim()) {
            handleSearch();
        }
        if (e.key === "Escape") {
            handleClearSearch();
        }
    };

    return (
        <div className="relative max-w-2xl mx-auto space-y-6">
            {/* Search Input */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground size-5" />
                <Input
                    placeholder="Enter SMILES (CCO) or name (ethanol)"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="pl-12 pr-12 py-6 text-lg rounded-xl border-2 focus:border-primary transition-colors"
                    disabled={isLoading}
                />
                {query && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleClearSearch}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:bg-muted"
                    >
                        <X className="size-4" />
                    </Button>
                )}
            </div>

            {/* Search Status */}
            {query && (
                <div className="text-center space-y-2">
                    {detectedMode && (
                        <div className="text-sm text-muted-foreground">
                            Detected: <span className="font-medium capitalize">{detectedMode}</span> search
                        </div>
                    )}
                    
                    {isLoading && (
                        <div className="flex items-center justify-center gap-2 text-mblue">
                            <Loader2 className="size-4 animate-spin" />
                            <span>Searching...</span>
                        </div>
                    )}
                    
                    {error && (
                        <div className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                            {error}
                        </div>
                    )}
                </div>
            )}

            {/* Example Compounds */}
            <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3 text-center">
                    Try these examples:
                </h3>
                <div className="flex max-w-md mx-auto flex-wrap justify-center gap-2">
                    {exampleCompounds.map((compound) => (
                        <Badge
                            key={compound.smiles}
                            variant="secondary"
                            className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors px-3 py-1"
                            onClick={() => handleExampleClick(compound)}
                            title={compound.description}
                        >
                            {compound.name}
                        </Badge>
                    ))}
                </div>
            </div>

            {/* Manual Search Button */}
            {query && !isLoading && (
                <div className="text-center">
                    <Button
                        onClick={() => handleSearch()}
                        className="px-8"
                        variant="outline"
                    >
                        Search Now
                    </Button>
                </div>
            )}
        </div>
    );
}
