import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface CompoundIdentificationProps {
  substanceData: {
    name: string;
    smiles?: string;
    iupac_name?: string;
    molecular_formula?: string;
    molecular_weight?: number;
    cid?: string;
    sid?: string;
    inchi_key?: string;
    synonyms?: string[];
    common_names?: string[];
    [key: string]: any;
  };
}

export default function CompoundIdentification({ substanceData }: CompoundIdentificationProps) {
  const identifiers = [
    { label: "PubChem CID", value: substanceData.cid, link: substanceData.cid ? `https://pubchem.ncbi.nlm.nih.gov/compound/${substanceData.cid}` : null },
    { label: "PubChem SID", value: substanceData.sid, link: substanceData.sid ? `https://pubchem.ncbi.nlm.nih.gov/substance/${substanceData.sid}` : null },
    { label: "InChI Key", value: substanceData.inchi_key },
    { label: "SMILES", value: substanceData.smiles, monospace: true },
  ].filter(item => item.value);

  const molecularInfo = [
    { label: "Molecular Formula", value: substanceData.molecular_formula, monospace: true },
    { label: "Molecular Weight", value: substanceData.molecular_weight ? `${substanceData.molecular_weight} g/mol` : null },
  ].filter(item => item.value);

  const names = [
    { label: "Primary Name", value: substanceData.name },
    { label: "IUPAC Name", value: substanceData.iupac_name },
  ].filter(item => item.value);

  const synonyms = substanceData.synonyms || substanceData.common_names || [];

  return (
    <Card className="w-full">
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
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="identifiers">Identifiers</TabsTrigger>
            <TabsTrigger value="molecular">Molecular</TabsTrigger>
            <TabsTrigger value="names">Names</TabsTrigger>
            <TabsTrigger value="synonyms">Synonyms</TabsTrigger>
          </TabsList>
          
          <TabsContent value="identifiers" className="space-y-4 mt-4">
            <div className="grid gap-4">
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
            <div className="grid gap-4">
              {molecularInfo.map((item, index) => (
                <div key={index} className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </label>
                  <p className={`text-sm ${item.monospace ? "font-mono bg-background p-2 rounded" : ""}`}>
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
                <div className="flex flex-wrap gap-2">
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
        </Tabs>
      </CardContent>
    </Card>
  );
}
