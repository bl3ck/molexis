import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MoleculeStructure from "@/features/molecular-structure";
import type { SubstanceData } from "@/lib/api";

interface CompoundIdentificationProps {
  substanceData: SubstanceData;
}

export default function CompoundIdentification({ substanceData }: CompoundIdentificationProps) {
  const identifiers = [
    { label: "PubChem CID", value: substanceData.cid, link: substanceData.cid ? `https://pubchem.ncbi.nlm.nih.gov/compound/${substanceData.cid}` : null },
    { label: "PubChem SID", value: substanceData.sid, link: substanceData.sid ? `https://pubchem.ncbi.nlm.nih.gov/substance/${substanceData.sid}` : null },
    { label: "InChI Key", value: substanceData.inchi_key, monospace: true },
    { label: "InChI", value: substanceData.inchi, monospace: true },
    { label: "Canonical SMILES", value: substanceData.smiles, monospace: true },
    { label: "Isomeric SMILES", value: substanceData.isomeric_smiles, monospace: true },
  ].filter(item => item.value);

  const molecularInfo = [
    { label: "Molecular Formula", value: substanceData.molecular_formula, monospace: false },
    { label: "Molecular Weight", value: substanceData.molecular_weight ? `${substanceData.molecular_weight} g/mol` : null },
    { label: "Monoisotopic Mass", value: substanceData.monoisotopic_mass ? `${substanceData.monoisotopic_mass} g/mol` : null },
    { label: "Exact Mass", value: substanceData.exact_mass ? `${substanceData.exact_mass} g/mol` : null },
    { label: "Heavy Atom Count", value: substanceData.heavy_atom_count?.toString() },
    { label: "Formal Charge", value: substanceData.charge?.toString() },
    { label: "Complexity", value: substanceData.complexity?.toString() },
  ].filter(item => item.value);

  const names = [
    { label: "Primary Name", value: substanceData.name },
    { label: "IUPAC Name", value: substanceData.iupac_name },
  ].filter(item => item.value);

  const synonyms = Array.isArray(substanceData.synonyms) 
    ? substanceData.synonyms 
    : [];

  return (
    <Card className="w-full h-full rounded-l-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-lg font-semibold">Compound Identification</span>
          <Badge variant="secondary" className="text-xs">
            Foundational Data
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="identifiers" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="identifiers">Identifiers</TabsTrigger>
            <TabsTrigger value="molecular">Molecular</TabsTrigger>
            <TabsTrigger value="names">Names</TabsTrigger>
            <TabsTrigger value="synonyms">Synonyms</TabsTrigger>
            <TabsTrigger value="structure">Structure</TabsTrigger>
          </TabsList>
          
          <TabsContent value="identifiers" className="space-y-4 mt-4">
            <div className="grid sm:grid-cols-2 gap-4">
              {identifiers.map((item, index) => (
                <div key={index} className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </label>
                  {item.link ? (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline block break-all"
                    >
                      <code className={item.monospace ? "bg-background p-1 rounded text-xs" : ""}>
                        {item.value}
                      </code>
                    </a>
                  ) : (
                    <p className={`text-sm break-all ${item.monospace ? "font-mono bg-background p-2 rounded" : ""}`}>
                      {item.value}
                    </p>
                  )}
                </div>
              ))}
              {identifiers.length === 0 && (
                <p className="text-sm text-muted-foreground italic">
                  No identifier information available
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="molecular" className="space-y-4 mt-4">
            <div className="grid sm:grid-cols-2 gap-4">
              {molecularInfo.map((item, index) => (
                <div key={index} className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </label>
                  <p className={`text-sm ${item.monospace ? "font-mono bg-muted p-2 rounded border" : ""}`}>
                    {item.value}
                  </p>
                </div>
              ))}
              {molecularInfo.length === 0 && (
                <p className="text-sm text-muted-foreground italic">
                  No molecular information available
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="names" className="space-y-4 mt-4">
            <div className="grid gap-4">
              {names.map((item, index) => (
                <div key={index} className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </label>
                  <p className="text-sm break-words">
                    {item.value}
                  </p>
                </div>
              ))}
              {names.length === 0 && (
                <p className="text-sm text-muted-foreground italic">
                  No name information available
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="synonyms" className="space-y-4 mt-4">
            {synonyms.length > 0 ? (
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Alternative Names & Synonyms
                </label>
                <div className="mt-4 flex flex-wrap gap-2">
                  {synonyms.map((synonym: string, index: number) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {synonym}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No synonyms available
              </p>
            )}
          </TabsContent>

          <TabsContent value="structure" className="space-y-4 mt-4">
            {substanceData.smiles ? (
              <div className="space-y-4">
                <label className="text-sm font-medium text-muted-foreground">
                  Molecular Structure
                </label>
                <div className="flex justify-center p-4 bg-background rounded-lg border">
                  <MoleculeStructure 
                    id="compound-identification-structure" 
                    structure={substanceData.smiles}
                    width={300}
                    height={250}
                  />
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground font-mono bg-muted p-2 rounded">
                    SMILES: {substanceData.smiles}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No structure data available
              </p>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
