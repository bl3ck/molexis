import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SubstanceData } from "@/lib/api";

interface PhysicalPropertiesProps {
  substanceData: SubstanceData;
}

export default function PhysicalProperties({ substanceData }: PhysicalPropertiesProps) {
  const experimentalProps = substanceData.experimental_properties || {};

  // Group properties by category
  const thermalProperties = [
    'Melting Point',
    'Boiling Point',
    'Flash Point'
  ];

  const physicalProperties = [
    'Physical Description',
    'Density',
    'Refractive Index',
    'Vapor Pressure'
  ];

  const solubilityProperties = [
    'Solubility'
  ];

  const computedProperties = [
    'LogP',
    "Henry's Law Constant",
    'Atmospheric OH Rate Constant'
  ];

  const renderPropertyGroup = (title: string, propertyNames: string[], description: string) => {
    const groupProperties = propertyNames
      .map(name => ({ name, data: experimentalProps[name] }))
      .filter(prop => prop.data && prop.data.length > 0);

    if (groupProperties.length === 0) {
      return (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {title}
              <Badge variant="outline" className="text-xs">No Data</Badge>
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
        </Card>
      );
    }

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {title}
            <Badge variant="secondary" className="text-xs">
              {groupProperties.length} properties
            </Badge>
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {groupProperties.map((prop) => (
            <div key={prop.name} className="space-y-2">
              <h4 className="font-medium text-sm text-muted-foreground">{prop.name}</h4>
              <div className="space-y-2">
                {prop.data.map((item, index) => (
                  <div key={index} className="bg-muted p-3 rounded-lg">
                    <div className="font-mono text-sm">{item.value}</div>
                    {item.description && (
                      <div className="text-xs text-muted-foreground mt-1">
                        {item.description}
                      </div>
                    )}
                    {item.reference && (
                      <Badge variant="outline" className="text-xs mt-2">
                        Ref: {item.reference}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  };

  const hasAnyData = Object.keys(experimentalProps).length > 0;

  if (!hasAnyData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Physical & Chemical Properties</CardTitle>
          <CardDescription>
            Experimental and computed property data from PubChem
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <p>No experimental property data available for this compound.</p>
            <p className="text-sm mt-2">
              This might indicate limited experimental studies or data availability in PubChem.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Physical & Chemical Properties</h3>
        <p className="text-sm text-muted-foreground">
          Experimental and computed data compiled from various scientific sources
        </p>
      </div>

      <Tabs defaultValue="physical" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="physical">Physical</TabsTrigger>
          <TabsTrigger value="thermal">Thermal</TabsTrigger>
          <TabsTrigger value="solubility">Solubility</TabsTrigger>
          <TabsTrigger value="computed">Computed</TabsTrigger>
        </TabsList>

        <TabsContent value="thermal" className="mt-4">
          {renderPropertyGroup(
            "Thermal Properties",
            thermalProperties,
            "Temperature-dependent properties critical for processing and safety"
          )}
        </TabsContent>

        <TabsContent value="physical" className="mt-4">
          {renderPropertyGroup(
            "Physical Properties",
            physicalProperties,
            "Fundamental physical characteristics and appearance"
          )}
        </TabsContent>

        <TabsContent value="solubility" className="mt-4">
          {renderPropertyGroup(
            "Solubility Properties",
            solubilityProperties,
            "Solubility in various solvents - crucial for processing and applications"
          )}
        </TabsContent>

        <TabsContent value="computed" className="mt-4">
          {renderPropertyGroup(
            "Computed Properties",
            computedProperties,
            "Theoretical properties calculated from molecular structure"
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
