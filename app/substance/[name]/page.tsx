import SubstanceDisplay from "@/features/substance-display";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import SubstanceError from "@/features/substance-display/components/substance-error";
import SubstanceLoading from "@/features/substance-display/components/substance-loading";

interface SinglePageProps {
  params: Promise<{ name: string }>;
}

interface SubstanceData {
  name: string;
  smiles?: string;
  iupac_name?: string;
  molecular_formula?: string;
  molecular_weight?: number;
  cid?: string;
  sid?: string;
  inchi_key?: string;
  synonyms?: string[];
  sdf3d?: string;
  [key: string]: any;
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

  let substanceData: SubstanceData | null = null;
  let error: string | null = null;

  // Fetch substance data
  try {
    // Build proper URL - handle both relative and absolute URLs
    const baseUrl = process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.NODE_ENV === 'development'
        ? 'http://localhost:3000'
        : '';

    const apiUrl = `${baseUrl}/api/substance/${encodeURIComponent(name)}`;

    const res = await fetch(apiUrl, {
      // Add timeout and proper headers
      headers: {
        'Content-Type': 'application/json',
      },
      // Cache for 5 minutes in production
      next: { revalidate: 300 }
    });

    if (!res.ok) {
      if (res.status === 404) {
        error = `Substance "${name}" not found. Please check the name and try again.`;
      } else if (res.status >= 500) {
        error = "Server error occurred. Please try again later.";
      } else {
        error = `Failed to fetch substance data (${res.status}).`;
      }
    } else {
      substanceData = await res.json();

      if (!substanceData?.iupac_name  || !substanceData?.smiles) {
        error = "Substance is not valid.";
        return <SubstanceError error={error} name={name} />;
      }

      // Validate the response data
      if (!substanceData || typeof substanceData !== 'object') {
        error = "Invalid substance data received.";
        substanceData = null;
      }
    }
  } catch (e) {
    console.error("Error fetching substance data:", e);
    error = "Network error occurred. Please check your connection and try again.";
  }

  // Handle error cases
  if (error) {
    return <SubstanceError error={error} name={name} />;
  }

  // Handle no data case (shouldn't happen if API is working correctly)
  if (!substanceData) {
    return <SubstanceError error="No substance data available." name={name} />;
  }

  // Get SDF structure if available
  const sdf3dUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${substanceData.name}/SDF?record_type=3d`;
  const res = await fetch(sdf3dUrl);
  let sdf3d = await res.text();

  if (!res.ok) {
    console.error(`===> Failed to fetch SDF data for ${substanceData.name}:`, res.ok);
    sdf3d = "";
  }

  substanceData.sdf3d = sdf3d;

  return (
    <div className="container mx-auto p-8">
      {/* Header with navigation */}
      <div className="mb-6">
        <Link href="/">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="size-4 mr-2" />
            Back to Search
          </Button>
        </Link>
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