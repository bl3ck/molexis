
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

type SubstanceData = {
    name?: string;
    smiles?: string;
    sdf3d?: string;
    // Add other properties as needed
};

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
                    <TabsTrigger value="safety">Safety</TabsTrigger>
                    <TabsTrigger value="similarity">Similarity</TabsTrigger>
                    <TabsTrigger value="marketplaces">Marketplaces</TabsTrigger>
                </TabsList>
                <TabsContent value="summary">
                    <Card>
                        <CardHeader>
                            <CardTitle>Summary</CardTitle>
                            <CardDescription>
                                Make changes to your account here. Click save when you&apos;re
                                done.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-6">

                        </CardContent>
                        <CardFooter>
                            <Button>Save changes</Button>
                        </CardFooter>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}

