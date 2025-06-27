
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import MoleculeStructure from "../molecular-structure"
import Sdf3dStructure from "../sdf3d-structure"
import { PhysicalProperties } from "./components"
import type { SubstanceData } from "@/lib/api";

interface AnalysisResultsProps {
    substanceData: SubstanceData;
}

export default function AnalysisResults({ substanceData }: AnalysisResultsProps) {
    const { name: substanceName } = substanceData;
    return (
        <div className="">
            <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold">{substanceName} - {substanceData.smiles}</h1>
                    {substanceData.smiles && (
                        <MoleculeStructure id="smiles" structure={substanceData.smiles} />
                    )}
                </div>
            </div>
            <Tabs defaultValue="summary">
                <TabsList>
                    <TabsTrigger value="summary">Summary</TabsTrigger>
                    <TabsTrigger value="properties">Properties</TabsTrigger>
                    <TabsTrigger value="safety">Safety</TabsTrigger>
                    <TabsTrigger value="similarity">Similarity</TabsTrigger>
                    <TabsTrigger value="marketplaces">Marketplaces</TabsTrigger>
                </TabsList>
                <TabsContent value="summary">
                    <Card>
                        <CardHeader>
                            <CardTitle>Summary</CardTitle>
                            <CardDescription>
                                Overview of compound identification and key characteristics.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-6">
                            {/* Summary content can be added here */}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="properties">
                    <PhysicalProperties substanceData={substanceData} />
                </TabsContent>
                <TabsContent value="safety">
                    <Card>
                        <CardHeader>
                            <CardTitle>Safety Information</CardTitle>
                            <CardDescription>
                                Safety data and hazard information.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-6">
                            {/* Safety content to be implemented */}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="similarity">
                    <Card>
                        <CardHeader>
                            <CardTitle>Chemical Similarity</CardTitle>
                            <CardDescription>
                                Similar compounds and structural relationships.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-6">
                            {/* Similarity content to be implemented */}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="marketplaces">
                    <Card>
                        <CardHeader>
                            <CardTitle>Commercial Sources</CardTitle>
                            <CardDescription>
                                Supplier and vendor information.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-6">
                            {/* Marketplace content to be implemented */}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}

