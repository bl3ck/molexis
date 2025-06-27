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
import { ClientErrorBoundary } from "@/components/error-boundary";

interface SinglePageProps {
  params: Promise<{ name: string }>;
}

// Ensure this is a server component
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

async function SubstancePageContent({ name }: { name: string }) {
  let substanceData: SubstanceData | null = null;
  let error: string | null = null;

  try {
    console.log(`[SERVER] Substance page loading for: ${name}`);
    substanceData = await getCompleteSubstanceData(name);
    console.log(`[SERVER] Data loaded successfully for: ${name}`);
  } catch (e) {
    console.error(`[SERVER] Error loading data for: ${name}`, e);
    const apiError = handleApiError(e);
    error = getErrorDisplayMessage(apiError, name);
  }

  if (error) {
    console.log(`[SERVER] Returning error component for: ${name}`);
    return <SubstanceError error={error} name={name} />;
  }

  if (!substanceData) {
    console.log(`[SERVER] No data available for: ${name}`);
    return <SubstanceError error="No substance data available." name={name} />;
  }

  console.log(`[SERVER] Rendering substance display for: ${name}`);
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
        <ClientErrorBoundary fallback={
          <div className="p-4 border border-red-300 bg-red-50 rounded-lg">
            <h3 className="text-red-800 font-bold">Component Rendering Error</h3>
            <p className="text-red-600">The substance data loaded successfully, but there was an error displaying it.</p>
            <p className="text-sm text-red-500 mt-2">Check the browser console for more details.</p>
          </div>
        }>
          <SubstanceDisplay substanceData={substanceData} />
        </ClientErrorBoundary>
      </Suspense>
    </div>
  );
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