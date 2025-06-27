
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
import { PhysicalProperties, SyntheticApplications, SafetyHandling } from "./components"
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
            <Tabs defaultValue="synthesis">
                <TabsList>
                    <TabsTrigger value="synthesis">Synthesis & Applications</TabsTrigger>
                    <TabsTrigger value="properties">Properties</TabsTrigger>
                    <TabsTrigger value="safety">Safety</TabsTrigger>
                </TabsList>
                <TabsContent value="synthesis">
                    <SyntheticApplications substanceData={substanceData} />
                </TabsContent>
                <TabsContent value="properties">
                    <PhysicalProperties substanceData={substanceData} />
                </TabsContent>
                <TabsContent value="safety">
                    <SafetyHandling substanceData={substanceData} />
                </TabsContent>
            </Tabs>
        </div>
    );
}

