import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function SubstanceError({ error, name }: { error: string; name: string }) {
  return (
    <div className="container mx-auto p-8">
      <div className="mb-6">
        <Link href="/">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="size-4 mr-2" />
            Back to Search
          </Button>
        </Link>
        <h1 className="text-2xl font-bold text-destructive">Error Loading Substance</h1>
      </div>
      
      <Alert variant="destructive" className="mb-6">
        <AlertCircle className="size-4" />
        <AlertDescription>
          {error}
        </AlertDescription>
      </Alert>

      <div className="bg-muted p-4 rounded-lg">
        <p className="text-sm text-muted-foreground">
          Searched for: <span className="font-mono font-medium">{name}</span>
        </p>
      </div>

      <div className="mt-6 space-y-2">
        <p className="text-sm text-muted-foreground">Try:</p>
        <ul className="text-sm text-muted-foreground space-y-1 ml-4">
          <li>• Checking the spelling of the compound name</li>
          <li>• Using a different identifier (SMILES, CID, or common name)</li>
          <li>• Searching for a simpler or more common variant</li>
        </ul>
      </div>
    </div>
  );
}
