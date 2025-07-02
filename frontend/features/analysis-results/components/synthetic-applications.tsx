import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExternalLink, FileText, Beaker, Search } from "lucide-react";
import type { SubstanceData } from "@/lib/api";

interface SyntheticApplicationsProps {
  substanceData: SubstanceData;
}

export default function SyntheticApplications({ substanceData }: SyntheticApplicationsProps) {
  const { cid, name, iupac_name } = substanceData;

  // Generate PubChem-based search URLs
  const generateSearchUrl = (searchType: 'literature' | 'patents' | 'synthesis') => {
    const baseUrl = 'https://pubchem.ncbi.nlm.nih.gov';
    const searchQuery = encodeURIComponent(name || iupac_name || '');
    
    switch (searchType) {
      case 'literature':
        return `${baseUrl}/compound/${cid}#section=Literature`;
      case 'patents':
        return `${baseUrl}/compound/${cid}#section=Patents`;
      case 'synthesis':
        return `https://pubmed.ncbi.nlm.nih.gov/?term=${searchQuery}+synthesis`;
      default:
        return `${baseUrl}/compound/${cid}`;
    }
  };

  const searchCategories = [
    {
      id: 'synthesis',
      title: 'Synthetic Routes',
      description: 'Published methods for synthesizing this compound and its derivatives',
      icon: Beaker,
      url: generateSearchUrl('synthesis'),
      external: true
    },
    {
      id: 'literature',
      title: 'Scientific Literature',
      description: 'Research papers and studies featuring this compound',
      icon: FileText,
      url: generateSearchUrl('literature'),
      external: true
    },
    {
      id: 'patents',
      title: 'Patent References',
      description: 'Industrial applications and patented uses',
      icon: Search,
      url: generateSearchUrl('patents'),
      external: true
    }
  ];

  const applicationAreas = [
    'Pharmaceuticals & Drug Discovery',
    'Materials Science & Polymers',
    'Catalysis & Chemical Processing',
    'Environmental & Green Chemistry',
    'Analytical Chemistry & Standards',
    'Biotechnology & Biochemistry'
  ];

  const renderSearchCategory = (category: typeof searchCategories[0]) => {
    const IconComponent = category.icon;
    
    return (
      <Card key={category.id} className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconComponent className="h-5 w-5" />
            {category.title}
          </CardTitle>
          <CardDescription>{category.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            asChild 
            className="w-full" 
            variant="outline"
          >
            <a 
              href={category.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2"
            >
              Search {category.title}
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Synthetic & Application-Oriented Information</h3>
        <p className="text-sm text-muted-foreground">
          Literature, patents, and application data from PubChem and scientific databases
        </p>
      </div>

      <Tabs defaultValue="applications" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="applications">Applications</TabsTrigger>
          <TabsTrigger value="search">Literature Search</TabsTrigger>
          <TabsTrigger value="characterization">Characterization</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="mt-4">
          <div className="grid gap-4 md:grid-cols-3">
            {searchCategories.map(renderSearchCategory)}
          </div>
          
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Research Insights</CardTitle>
              <CardDescription>
                Explore comprehensive scientific data for {name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">PubChem CID: {cid}</Badge>
                <Button asChild variant="link" size="sm">
                  <a 
                    href={`https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1"
                  >
                    View Full PubChem Record
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Access detailed compound information, bioactivity data, and cross-references to scientific literature.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="applications" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Potential Application Areas</CardTitle>
              <CardDescription>
                Common research and industrial domains where this compound may be relevant
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2">
                {applicationAreas.map((area) => (
                  <div key={area} className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <div className="w-2 h-2 bg-primary rounded-full" />
                    <span className="text-sm font-medium">{area}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  <strong>Tip:</strong> Use the literature search above to find specific applications and synthetic methods for this compound in your area of interest.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="characterization" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Characterization Resources</CardTitle>
              <CardDescription>
                Find analytical and characterization data from scientific literature
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <h4 className="font-medium">Spectroscopic Data</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• NMR (¹H, ¹³C, 2D)</li>
                    <li>• IR/FTIR Spectroscopy</li>
                    <li>• Mass Spectrometry</li>
                    <li>• UV-Vis Spectroscopy</li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium">Structural Analysis</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• X-ray Crystallography</li>
                    <li>• Powder Diffraction (XRD)</li>
                    <li>• Electron Microscopy</li>
                    <li>• Thermal Analysis</li>
                  </ul>
                </div>
              </div>
              
              <div className="mt-4">
                <Button asChild variant="outline" className="w-full">
                  <a 
                    href={`https://www.google.com/scholar?q="${name}"+characterization+NMR+IR`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2"
                  >
                    Search Google Scholar for Characterization Data
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
