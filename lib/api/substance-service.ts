// API service layer for substance-related data fetching
import { cache } from 'react';

export interface SubstanceData {
  name: string;
  smiles?: string;
  iupac_name?: string;
  molecular_formula?: string;
  molecular_weight?: number;
  cid?: string;
  sid?: string;
  inchi_key?: string;
  inchi?: string;
  isomeric_smiles?: string;
  synonyms?: string[];
  sdf3d?: string;
  
  // Additional properties from enhanced API
  monoisotopic_mass?: number;
  exact_mass?: number;
  heavy_atom_count?: number;
  charge?: number;
  complexity?: number;
  classification?: Array<{
    name: string;
    value: string;
  }>;
  
  // Experimental properties
  experimental_properties?: {
    [key: string]: Array<{
      name: string;
      value: string;
      description?: string;
      reference?: string;
    }>;
  };
  
  [key: string]: unknown;
}

export interface ApiError {
  message: string;
  status?: number;
  type: 'not_found' | 'server_error' | 'network_error' | 'validation_error';
}

class SubstanceApiService {
  private baseUrl: string;

  constructor() {
    // Configure API base URL based on environment
    if (process.env.NODE_ENV === 'development') {
      // Development: Flask server runs on port 5328
      this.baseUrl = process.env.FLASK_API_URL || 'http://localhost:5328';
    } else {
      // Production: Use Next.js API routes (relative URLs)
      this.baseUrl = process.env.FLASK_API_URL || '';
    }
  }

  /**
   * Fetch basic substance data from internal API
   */
  private async fetchSubstanceData(name: string): Promise<SubstanceData> {
    const apiUrl = `${this.baseUrl}/api/substance/${encodeURIComponent(name)}`;

    try {
      const response = await fetch(apiUrl, {
        headers: {
          'Content-Type': 'application/json',
        },
        next: { revalidate: 300 } // Cache for 5 minutes
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`Substance "${name}" not found. Please check the name and try again.`);
        } else if (response.status >= 500) {
          throw new Error("Server error occurred. Please try again later.");
        } else {
          throw new Error(`Failed to fetch substance data (${response.status}).`);
        }
      }

      // Check if response has content before parsing JSON
      const responseText = await response.text();
      if (!responseText || responseText.trim() === '') {
        throw new Error("Empty response received from server.");
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Failed to parse response as JSON:", parseError);
        throw new Error("Invalid JSON response from server.");
      }
      
      if (!data || typeof data !== 'object') {
        throw new Error("Invalid substance data received.");
      }

      return data;
      
    } catch (fetchError) {
      // If it's a network error (API server not running), re-throw with more context
      if (fetchError instanceof TypeError && fetchError.message.includes('fetch')) {
        throw new Error(`Cannot connect to API server. Make sure the server is running on ${this.baseUrl}`);
      }
      throw fetchError;
    }
  }

  /**
   * Fetch 3D SDF structure data
   */
  private async fetchSdf3dData(substanceData: SubstanceData): Promise<string> {
    let sdf3dUrl: string;
    
    if (substanceData.cid) {
      sdf3dUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${substanceData.cid}/SDF?record_type=3d`;
    } else {
      sdf3dUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(substanceData.name)}/SDF?record_type=3d`;
    }

    try {
      const response = await fetch(sdf3dUrl, {
        next: { revalidate: 3600 } // Cache for 1 hour
      });

      if (!response.ok) {
        console.warn(`Failed to fetch SDF data for ${substanceData.name}: ${response.status}`);
        return "";
      }

      return await response.text();
    } catch (error) {
      console.error(`Error fetching SDF data for ${substanceData.name}:`, error);
      return "";
    }
  }

  /**
   * Fetch additional compound properties from PubChem
   */
  private async fetchAdditionalProperties(cid: string): Promise<Partial<SubstanceData>> {
    const additionalData: Partial<SubstanceData> = {};

    try {
      // Fetch extended properties
      const propsUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/property/InChI,InChIKey,CanonicalSMILES,IsomericSMILES,MolecularFormula,MolecularWeight,MonoisotopicMass,ExactMass,HeavyAtomCount,Charge,Complexity/JSON`;
      
      const propsResponse = await fetch(propsUrl, {
        next: { revalidate: 3600 } // Cache for 1 hour
      });

      if (propsResponse.ok) {
        const propsData = await propsResponse.json();
        if (propsData?.PropertyTable?.Properties?.[0]) {
          const props = propsData.PropertyTable.Properties[0];
          additionalData.inchi = props.InChI;
          additionalData.inchi_key = props.InChIKey;
          additionalData.isomeric_smiles = props.IsomericSMILES;
          additionalData.monoisotopic_mass = props.MonoisotopicMass;
          additionalData.exact_mass = props.ExactMass;
          additionalData.heavy_atom_count = props.HeavyAtomCount;
          additionalData.charge = props.Charge;
          additionalData.complexity = props.Complexity;
        }
      }

      // Fetch experimental properties from PubChem sections
      await this.fetchExperimentalProperties(cid, additionalData);

      // Fetch classification data
      const classificationUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/${cid}/JSON/?heading=Chemical%20Classification`;
      
      const classResponse = await fetch(classificationUrl, {
        next: { revalidate: 86400 } // Cache for 24 hours
      });

      if (classResponse.ok) {
        const classData = await classResponse.json();
        // Extract classification information if available
        additionalData.classification = this.extractClassificationData(classData);
      }

    } catch (error) {
      console.error(`Error fetching additional properties for CID ${cid}:`, error);
    }

    return additionalData;
  }

  /**
   * Fetch experimental physical and chemical properties
   */
  private async fetchExperimentalProperties(cid: string, additionalData: Partial<SubstanceData>): Promise<void> {
    try {
      // Fetch physical and chemical properties from PubChem sections
      const sectionsToFetch = [
        'Physical%20Description',
        'Melting%20Point',
        'Boiling%20Point', 
        'Density',
        'Solubility',
        'Refractive%20Index',
        'Vapor%20Pressure',
        'Flash%20Point',
        'LogP',
        'Henry%27s%20Law%20Constant',
        'Atmospheric%20OH%20Rate%20Constant'
      ];

      const propertyPromises = sectionsToFetch.map(async (section) => {
        try {
          const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/${cid}/JSON/?heading=${section}`;
          const response = await fetch(url, {
            next: { revalidate: 3600 }
          });
          
          if (response.ok) {
            const data = await response.json();
            return { section: section.replace(/%20/g, ' ').replace(/%27/g, "'"), data };
          }
        } catch (error) {
          console.warn(`Failed to fetch ${section}:`, error);
        }
        return null;
      });

      const results = await Promise.all(propertyPromises);
      const experimentalProperties: {
        [key: string]: Array<{
          name: string;
          value: string;
          description?: string;
          reference?: string;
        }>;
      } = {};

      results.forEach(result => {
        if (result?.data?.Record?.Section) {
          const extractedData = this.extractPropertyData(result.data, result.section);
          if (extractedData) {
            experimentalProperties[result.section] = extractedData;
          }
        }
      });

      additionalData.experimental_properties = experimentalProperties;

    } catch (error) {
      console.error(`Error fetching experimental properties for CID ${cid}:`, error);
    }
  }

  /**
   * Extract property data from PubChem section response
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private extractPropertyData(data: any, sectionName: string): any {
    try {
      if (!data?.Record?.Section) return null;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const findSection = (sections: any[], targetHeading: string): any => {
        for (const section of sections) {
          if (section.TOCHeading === targetHeading) {
            return section;
          }
          if (section.Section) {
            const found = findSection(section.Section, targetHeading);
            if (found) return found;
          }
        }
        return null;
      };

      const targetSection = findSection(data.Record.Section, sectionName);
      
      if (targetSection?.Information) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return targetSection.Information.map((info: any) => ({
          name: info.Name || sectionName,
          value: this.extractValue(info.Value),
          description: info.Description || null,
          reference: info.ReferenceNumber || null
        }));
      }

    } catch (error) {
      console.error(`Error extracting ${sectionName} data:`, error);
    }
    return null;
  }

  /**
   * Extract value from PubChem property value object
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private extractValue(value: any): string {
    if (!value) return '';
    
    if (value.StringWithMarkup) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return value.StringWithMarkup.map((item: any) => item.String).join(' ');
    }
    
    if (value.Number) {
      return value.Number.toString() + (value.Unit ? ` ${value.Unit}` : '');
    }
    
    if (typeof value === 'string') {
      return value;
    }
    
    if (Array.isArray(value)) {
      return value.map(v => this.extractValue(v)).join(', ');
    }
    
    return JSON.stringify(value);
  }

  /**
   * Extract classification data from PubChem response
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private extractClassificationData(classData: any): any {
    try {
      if (classData?.Record?.Section) {
        const sections = classData.Record.Section;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const classificationSection = sections.find((section: any) => 
          section.TOCHeading === "Chemical Classification"
        );
        
        if (classificationSection?.Information) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          return classificationSection.Information.map((info: any) => ({
            name: info.Name,
            value: info.Value?.StringWithMarkup?.[0]?.String || info.Value
          }));
        }
      }
    } catch (error) {
      console.error("Error extracting classification data:", error);
    }
    return null;
  }

  /**
   * Validate substance data completeness
   */
  private validateSubstanceData(data: SubstanceData): void {
    if (!data?.name) {
      throw new Error("Substance data is missing a name.");
    }

    // Be more flexible - accept if we have at least one key identifier
    const hasValidIdentifier = data.smiles || data.molecular_formula || data.cid || data.iupac_name;
    
    if (!hasValidIdentifier) {
      throw new Error("Substance data lacks sufficient chemical identifiers.");
    }
  }

  /**
   * Main method to fetch complete substance information
   */
  async getCompleteSubstanceData(name: string): Promise<SubstanceData> {
    try {
      // Fetch basic substance data
      const substanceData = await this.fetchSubstanceData(name);
      
      // Validate basic data
      this.validateSubstanceData(substanceData);

      // Fetch additional data in parallel
      const [sdf3d, additionalProps] = await Promise.all([
        this.fetchSdf3dData(substanceData),
        substanceData.cid ? this.fetchAdditionalProperties(substanceData.cid) : Promise.resolve({})
      ]);

      // Combine all data
      const completeData: SubstanceData = {
        ...substanceData,
        ...additionalProps,
        sdf3d
      };

      return completeData;

    } catch (error) {
      console.error("Error in getCompleteSubstanceData:", error);
      throw error;
    }
  }

  /**
   * Convert SMILES to name
   */
  async convertSmilesToName(smiles: string): Promise<{ name: string }> {
    const apiUrl = `${this.baseUrl}/api/smiles-to-name/${encodeURIComponent(smiles)}`;

    const response = await fetch(apiUrl, {
      headers: {
        'Content-Type': 'application/json',
      },
      next: { revalidate: 300 }
    });

    if (!response.ok) {
      throw new Error(`Failed to convert SMILES to name (${response.status}).`);
    }

    return await response.json();
  }
}

// Create cached versions of the service methods for better performance
const substanceApiService = new SubstanceApiService();

export const getCompleteSubstanceData = cache(
  (name: string) => substanceApiService.getCompleteSubstanceData(name)
);

export const convertSmilesToName = cache(
  (smiles: string) => substanceApiService.convertSmilesToName(smiles)
);

export default substanceApiService;
