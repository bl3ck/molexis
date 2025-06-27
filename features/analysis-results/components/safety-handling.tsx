import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Shield, 
  AlertTriangle, 
  Flame, 
  Skull, 
  Eye, 
  Droplets, 
  Wind, 
  ExternalLink,
  Info,
  AlertCircle,
  ShieldAlert
} from "lucide-react";
import type { SubstanceData } from "@/lib/api";

interface SafetyHandlingProps {
  substanceData: SubstanceData;
}

export default function SafetyHandling({ substanceData }: SafetyHandlingProps) {
  const { cid, name, iupac_name } = substanceData;

  // Generate safety-related search URLs
  const generateSafetyUrl = (searchType: 'hsdb' | 'sds' | 'toxicity' | 'pubchem_safety') => {
    const searchQuery = encodeURIComponent(name || iupac_name || '');
    
    switch (searchType) {
      case 'hsdb':
        return `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}#section=Hazards-Identification`;
      case 'sds':
        return `https://www.google.com/search?q="${searchQuery}"+safety+data+sheet+SDS+filetype:pdf`;
      case 'toxicity':
        return `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}#section=Toxicity`;
      case 'pubchem_safety':
        return `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}#section=Safety-and-Hazards`;
      default:
        return `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`;
    }
  };

  const hazardCategories = [
    {
      id: 'physical',
      title: 'Physical Hazards',
      icon: Flame,
      color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
      items: [
        'Flammability and Fire Hazards',
        'Explosion Risk',
        'Reactivity with Air/Water',
        'Oxidizing Properties',
        'Compressed Gas Hazards'
      ]
    },
    {
      id: 'health',
      title: 'Health Hazards',
      icon: Skull,
      color: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
      items: [
        'Acute Toxicity (Oral, Dermal, Inhalation)',
        'Chronic/Long-term Effects',
        'Carcinogenicity',
        'Reproductive Toxicity',
        'Skin/Eye Irritation',
        'Respiratory Sensitization'
      ]
    },
    {
      id: 'environmental',
      title: 'Environmental Hazards',
      icon: Droplets,
      color: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
      items: [
        'Aquatic Toxicity',
        'Bioaccumulation Potential',
        'Persistence in Environment',
        'Ozone Depletion',
        'Soil Contamination Risk'
      ]
    }
  ];

  const safetyResources = [
    {
      title: 'PubChem Safety Data',
      description: 'Comprehensive hazard identification and safety information',
      url: generateSafetyUrl('pubchem_safety'),
      icon: Shield
    },
    {
      title: 'HSDB Toxicity Data',
      description: 'Hazardous Substances Data Bank - detailed toxicological information',
      url: generateSafetyUrl('hsdb'),
      icon: ShieldAlert
    },
    {
      title: 'Safety Data Sheets',
      description: 'Find commercial SDS documents for handling procedures',
      url: generateSafetyUrl('sds'),
      icon: AlertCircle
    },
    {
      title: 'Toxicity Studies',
      description: 'Research studies on biological effects and toxicity',
      url: generateSafetyUrl('toxicity'),
      icon: AlertTriangle
    }
  ];

  const handlingPrecautions = [
    {
      category: 'Personal Protective Equipment (PPE)',
      items: [
        'Chemical-resistant gloves (nitrile, neoprene)',
        'Safety goggles or face shield',
        'Lab coat or chemical-resistant clothing',
        'Closed-toe shoes',
        'Respiratory protection if needed'
      ]
    },
    {
      category: 'Engineering Controls',
      items: [
        'Work in well-ventilated area or fume hood',
        'Use explosion-proof equipment if flammable',
        'Ground equipment to prevent static buildup',
        'Emergency shower and eyewash stations nearby',
        'Fire suppression systems'
      ]
    },
    {
      category: 'Storage Requirements',
      items: [
        'Store in original container with proper labeling',
        'Keep away from incompatible materials',
        'Control temperature and humidity',
        'Segregate by hazard class',
        'Regular inventory and inspection'
      ]
    }
  ];

  const emergencyProcedures = [
    {
      situation: 'Skin Contact',
      steps: [
        'Remove contaminated clothing immediately',
        'Rinse affected area with water for 15-20 minutes',
        'Seek medical attention if irritation persists',
        'Do not use neutralizing agents'
      ]
    },
    {
      situation: 'Eye Contact',
      steps: [
        'Flush eyes with water for at least 15 minutes',
        'Remove contact lenses if easily removable',
        'Keep eyelids open during flushing',
        'Seek immediate medical attention'
      ]
    },
    {
      situation: 'Inhalation',
      steps: [
        'Move to fresh air immediately',
        'Keep person calm and at rest',
        'If breathing is difficult, provide oxygen',
        'Seek medical attention if symptoms persist'
      ]
    },
    {
      situation: 'Ingestion',
      steps: [
        'Do not induce vomiting unless instructed',
        'Rinse mouth with water',
        'Give water to drink if conscious',
        'Seek immediate medical attention'
      ]
    }
  ];

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Safety & Handling Information</h3>
        <p className="text-sm text-muted-foreground">
          Comprehensive safety data from HSDB, PubChem, and scientific literature
        </p>
      </div>

      <Tabs defaultValue="hazards" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="hazards">Hazards</TabsTrigger>
          <TabsTrigger value="handling">Handling</TabsTrigger>
          <TabsTrigger value="emergency">Emergency</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
        </TabsList>

        <TabsContent value="hazards" className="mt-4">
          <div className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>Safety Notice</AlertTitle>
              <AlertDescription>
                Always consult official Safety Data Sheets (SDS) and follow institutional safety protocols before handling any chemical compound.
              </AlertDescription>
            </Alert>

            <div className="grid gap-4 md:grid-cols-3">
              {hazardCategories.map((category) => {
                const IconComponent = category.icon;
                return (
                  <Card key={category.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <IconComponent className="h-5 w-5" />
                        {category.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {category.items.map((item, index) => (
                          <div key={index} className={`p-2 rounded text-xs ${category.color}`}>
                            {item}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="handling" className="mt-4">
          <div className="space-y-4">
            {handlingPrecautions.map((section, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle>{section.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {section.items.map((item, itemIndex) => (
                      <li key={itemIndex} className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                        <span className="text-sm">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="emergency" className="mt-4">
          <div className="space-y-4">
            <Alert className="border-red-200 bg-red-50 dark:bg-red-900/20">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertTitle className="text-red-800 dark:text-red-300">Emergency Procedures</AlertTitle>
              <AlertDescription className="text-red-700 dark:text-red-400">
                These are general guidelines. Always follow your institution's specific emergency protocols and seek professional medical attention when needed.
              </AlertDescription>
            </Alert>

            <div className="grid gap-4 md:grid-cols-2">
              {emergencyProcedures.map((procedure, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-orange-600" />
                      {procedure.situation}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="space-y-2">
                      {procedure.steps.map((step, stepIndex) => (
                        <li key={stepIndex} className="flex items-start gap-2">
                          <Badge variant="outline" className="text-xs mt-0.5">
                            {stepIndex + 1}
                          </Badge>
                          <span className="text-sm">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="resources" className="mt-4">
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {safetyResources.map((resource, index) => {
                const IconComponent = resource.icon;
                return (
                  <Card key={index} className="h-full">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <IconComponent className="h-5 w-5" />
                        {resource.title}
                      </CardTitle>
                      <CardDescription>{resource.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button asChild className="w-full" variant="outline">
                        <a 
                          href={resource.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-2"
                        >
                          Access {resource.title}
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Additional Safety Resources</CardTitle>
                <CardDescription>
                  Professional databases and regulatory information for {name}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-2 md:grid-cols-2">
                  <Button asChild variant="outline" size="sm">
                    <a 
                      href={`https://chem.nlm.nih.gov/chemidplus/rn/${name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1"
                    >
                      ChemIDplus Database
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <a 
                      href={`https://www.epa.gov/chemical-research`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1"
                    >
                      EPA Chemical Research
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <a 
                      href={`https://echa.europa.eu/information-on-chemicals`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1"
                    >
                      ECHA Database
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <a 
                      href={`https://www.osha.gov/chemicaldata`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1"
                    >
                      OSHA Chemical Data
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
