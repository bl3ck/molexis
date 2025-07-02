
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
        <div className="mt-12">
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

