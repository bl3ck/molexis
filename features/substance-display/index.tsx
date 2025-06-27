import AnalysisResults from "@/features/analysis-results";
import Sdf3dStructure from "@/features/sdf3d-structure";
import { CompoundIdentification } from "./components";
import type { SubstanceData } from "@/lib/api";

export default function SubstanceDisplay({ substanceData }: { substanceData: SubstanceData }) {
  const { name: substanceName } = substanceData;
  return (
    <div className="space-y-6">
      <div className="grid bg-card sm:grid-cols-12 rounded-2xl justify-between gap-2">
        {substanceData.sdf3d && (
          <div className="col-span-6 m-2 rounded-2xl overflow-hidden text-muted-foreground">
            <Sdf3dStructure sdfData={substanceData.sdf3d} />
          </div>
        )}
        <div className="col-span-6">
          <CompoundIdentification substanceData={substanceData} />
        </div>
      </div>

      <AnalysisResults substanceData={substanceData} />
    </div>
  );
}