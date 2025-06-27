import SubstanceDisplay from "@/features/substance-display";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import CSVExportButton from "@/components/csv-export-button";
import Link from "next/link";
import { notFound } from "next/navigation";
import SubstanceError from "@/features/substance-display/components/substance-error";
import { getCompleteSubstanceData, handleApiError, getErrorDisplayMessage } from "@/lib/api";
import { ClientErrorBoundary } from "@/components/error-boundary";

interface SinglePageProps {
  params: Promise<{ name: string }>;
}

// Ensure this is a server component - no client-side execution
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const revalidate = 0;

async function SubstancePageContent({ name }: { name: string }) {
  console.log(`[SERVER] Loading substance data for: ${name}`);
  
  try {
    const substanceData = await getCompleteSubstanceData(name);
    console.log(`[SERVER] Successfully loaded data for: ${name}`);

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

        {/* Main content with error boundary */}
        <ClientErrorBoundary fallback={
          <div className="p-4 border border-red-300 bg-red-50 rounded-lg">
            <h3 className="text-red-800 font-bold">Component Rendering Error</h3>
            <p className="text-red-600">The substance data loaded successfully, but there was an error displaying it.</p>
            <p className="text-sm text-red-500 mt-2">Check the browser console for more details.</p>
          </div>
        }>
          <SubstanceDisplay substanceData={substanceData} />
        </ClientErrorBoundary>
      </div>
    );
  } catch (e) {
    console.error(`[SERVER] Error loading data for: ${name}`, e);
    const apiError = handleApiError(e);
    const error = getErrorDisplayMessage(apiError, name);
    return <SubstanceError error={error} name={name} />;
  }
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
    console.log("[SERVER] Substance page accessed for:", name);
  } catch (error) {
    console.error("[SERVER] Error resolving params:", error);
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

  return <SubstancePageContent name={name} />;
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