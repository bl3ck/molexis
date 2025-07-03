'use client';

import SubstanceDisplay from "@/features/substance-display";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import CSVExportButton from "@/components/csv-export-button";
import Link from "next/link";
import { notFound } from "next/navigation";
import SubstanceError from "@/features/substance-display/components/substance-error";
import { handleApiError, getErrorDisplayMessage, ApiError } from "@/lib/api";
import substanceApiService from "@/lib/api/substance-service";
import type { SubstanceData } from "@/lib/api/substance-service";
import { ClientErrorBoundary } from "@/components/error-boundary";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

function SubstancePageContent({ name }: { name: string }) {
  const [substanceData, setSubstanceData] = useState<SubstanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        console.log(`Starting to fetch data for: ${name}`);
        const data = await substanceApiService.getCompleteSubstanceData(name);
        console.log(`Successfully fetched data for: ${name}`, data);
        setSubstanceData(data);
      } catch (err) {
        console.error('Error fetching substance data:', err);
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
      } finally {
        setLoading(false);
      }
    }
    
    fetchData();
  }, [name]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading substance data for {name}...</p>
        </div>
      </div>
    );
  }

  if (error) {
    const apiError = new Error(error);
    const handledError = handleApiError(apiError);
    const displayError = getErrorDisplayMessage(handledError, name);
    return <SubstanceError error={displayError} name={name} />;
  }

  if (!substanceData) {
    const notFoundError = new ApiError('No data found', 404, 'not_found');
    const displayError = getErrorDisplayMessage(notFoundError, name);
    return <SubstanceError error={displayError} name={name} />;
  }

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
}

export default function Substance() {
  const params = useParams();
  const rawName = params?.name as string;

  // Validate and decode parameters
  if (!rawName) {
    notFound();
  }

  let name: string;
  try {
    name = decodeURIComponent(rawName);
  } catch (error) {
    console.error("Error decoding name parameter:", error);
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