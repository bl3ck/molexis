import AnalysisResults from "@/features/analysis-results";
import Sdf3dStructure from "@/features/sdf3d-structure";

export default function SubstanceDisplay({ substanceData }: { substanceData: SubstanceData }) {
  const { name: substanceName } = substanceData;
  return (
    <div className="space-y-6">
      <div className="grid bg-card sm:grid-cols-12 rounded-2xl justify-between gap-6">
        {substanceData.sdf3d && (
          <div className="col-span-6 m-2 rounded-2xl overflow-hidden text-muted-foreground">
            <Sdf3dStructure sdfData={substanceData.sdf3d} />
          </div>
        )}
        <div className="col-span-6">
          <div className="p-6 pl-0 h-full">
            <h2 className="text-xl font-semibold mb-4">Substance Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Name</label>
                <p className="font-mono text-sm mt-1 break-all">{substanceData.name}</p>
              </div>

              {substanceData.smiles && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">SMILES</label>
                  <p className="font-mono text-sm mt-1 break-all bg-background font-mono p-2 rounded">
                    {substanceData.smiles}
                  </p>
                </div>
              )}

              {substanceData.iupac_name && (
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-muted-foreground">IUPAC Name</label>
                  <p className="text-sm mt-1 break-words">{substanceData.iupac_name}</p>
                </div>
              )}

              {substanceData.molecular_formula && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Molecular Formula</label>
                  <p className="font-mono text-sm mt-1">{substanceData.molecular_formula}</p>
                </div>
              )}

              {substanceData.molecular_weight && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Molecular Weight</label>
                  <p className="text-sm mt-1">{substanceData.molecular_weight} g/mol</p>
                </div>
              )}

              {substanceData.cid && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">PubChem CID</label>
                  <a
                    href={`https://pubchem.ncbi.nlm.nih.gov/compound/${substanceData.cid}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline mt-1 block"
                  >
                    {substanceData.cid}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AnalysisResults substanceData={substanceData} />
    </div>
  );
}