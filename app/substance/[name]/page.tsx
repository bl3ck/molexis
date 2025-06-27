import SubstanceDisplay from "@/features/substance-display";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import CSVExportButton from "@/components/csv-export-button";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import SubstanceError from "@/features/substance-display/components/substance-error";
import SubstanceLoading from "@/features/substance-display/components/substance-loading";
import { getCompleteSubstanceData, handleApiError, getErrorDisplayMessage } from "@/lib/api";
import type { SubstanceData } from "@/lib/api";

interface SinglePageProps {
  params: Promise<{ name: string }>;
}

export default async function Substance({ params }: SinglePageProps) {
  // Validate and decode parameters
  let name: string;
  try {
    const resolvedParams = await params;
    if (!resolvedParams.name) {
      notFound();
    }
    name = decodeURIComponent(resolvedParams.name);
    console.log("Substance page for:", name);
  } catch (error) {
    console.error("Error resolving params:", error);
    notFound();
  }

  // Validate name parameter
  if (!name || name.trim().length === 0) {
    notFound();
  }

  // Handle favicon requests - redirect to avoid API calls
  if (name === 'favicon.ico') {
    notFound();
  }

  let substanceData: SubstanceData | null = null;
  let error: string | null = null;

  // Fetch complete substance data using the API service
  try {
    console.log(`[Substance Page] Starting data fetch for: ${name}`);
    substanceData = await getCompleteSubstanceData(name);
    console.log(`[Substance Page] Successfully fetched data for: ${name}`, {
      hasData: !!substanceData,
      hasName: !!substanceData?.name,
      hasCid: !!substanceData?.cid,
      hasSmiles: !!substanceData?.smiles,
      hasSdf3d: !!substanceData?.sdf3d
    });
  } catch (e) {
    console.error(`[Substance Page] Error fetching data for: ${name}`, e);
    const apiError = handleApiError(e);
    error = getErrorDisplayMessage(apiError, name);
    console.error("Error fetching substance data:", apiError);
  }

  // Handle error cases
  if (error) {
    console.log(`[Substance Page] Showing error for: ${name}`, error);
    return <SubstanceError error={error} name={name} />;
  }

  // Handle no data case
  if (!substanceData) {
    console.log(`[Substance Page] No data available for: ${name}`);
    return <SubstanceError error="No substance data available." name={name} />;
  }

  console.log(`[Substance Page] Rendering substance display for: ${name}`);
  return (
    <div className="">
      {/* Header with navigation */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <Link href="/">
            <Button variant="ghost">
              <ArrowLeft className="size-4 mr-2" />
              Back to Search
            </Button>
          </Link>
          <CSVExportButton substanceData={substanceData} />
        </div>
        <h1 className="text-3xl font-bold">{substanceData.name}</h1>
      </div>

      {/* Main content with suspense boundary */}
      <Suspense fallback={<SubstanceLoading />}>
        <SubstanceDisplay substanceData={substanceData} />
      </Suspense>
    </div>
  );
}

// Generate metadata for better SEO
export async function generateMetadata({ params }: SinglePageProps) {
  try {
    const resolvedParams = await params;
    const name = decodeURIComponent(resolvedParams.name || "");

    return {
      title: `${name} - Substance Analysis`,
      description: `Detailed analysis and properties of ${name}`,
    };
  } catch {
    return {
      title: "Substance Analysis",
      description: "Chemical substance analysis and properties",
    };
  }
}