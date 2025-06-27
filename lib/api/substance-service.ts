// API service layer for substance-related data fetching
import { cache } from 'react';

// PubChem API response types
interface PubChemSection {
  TOCHeading?: string;
  Section?: PubChemSection[];
  Information?: Array<{
    Name?: string;
    Value?: {
      StringWithMarkup?: Array<{ String: string }>;
      Number?: number;
      Unit?: string;
    } | string;
    Description?: string;
    ReferenceNumber?: string;
  }>;
}

interface PubChemResponse {
  Record?: {
    Section?: PubChemSection[];
  };
}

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
    // Determine base URL based on environment
    if (typeof window !== 'undefined') {
      // Client-side: use relative URLs
      this.baseUrl = '';
      console.log('SubstanceApiService client-side baseUrl: (relative)');
    } else {
      // Server-side: use full URL with proper environment detection
      this.baseUrl = process.env.VERCEL_URL 
        ? `https://${process.env.VERCEL_URL}`
        : process.env.NEXTAUTH_URL 
        ? process.env.NEXTAUTH_URL
        : process.env.NODE_ENV === 'production'
        ? 'https://molexis.xyz'  // Fallback to your production domain
        : 'http://localhost:3000';
      
      console.log('SubstanceApiService server-side baseUrl:', this.baseUrl);
    }
  }

  /**
   * Fetch basic substance data from internal API with enhanced error handling
   */
  private async fetchSubstanceData(name: string): Promise<SubstanceData> {
    // Check if we're running in server-side context (during SSR) to avoid circular calls
    const isServerSide = typeof window === 'undefined';
    
    if (isServerSide) {
      // For server-side rendering, call PubChem directly to avoid circular API calls
      console.log(`[SERVER] Fetching substance data directly from PubChem for: ${name}`);
      return this.fetchSubstanceDataFromPubChem(name);
    }

    // For client-side, use the internal API
    const apiUrl = `${this.baseUrl}/api/substance/${encodeURIComponent(name)}`;
    console.log(`[CLIENT] Fetching substance data from: ${apiUrl}`);

    try {
      const response = await this.fetchWithTimeout(apiUrl, {
        headers: {
          'Content-Type': 'application/json',
        },
        next: { revalidate: 300 } // Cache for 5 minutes
      }, 30000); // 30 second timeout

      console.log(`Response status: ${response.status}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`Substance "${name}" not found. Please check the name and try again.`);
        } else if (response.status >= 500) {
          const errorText = await response.text().catch(() => 'Unknown server error');
          console.error(`Server error (${response.status}):`, errorText);
          throw new Error("Server error occurred. Please try again later.");
        } else {
          const errorText = await response.text().catch(() => 'Unknown error');
          console.error(`API error (${response.status}):`, errorText);
          throw new Error(`Failed to fetch substance data (${response.status}).`);
        }
      }

      // Check if response has content before parsing JSON
      const responseText = await response.text();
      console.log(`Response text length: ${responseText.length}`);
      
      if (!responseText || responseText.trim() === '') {
        throw new Error("Empty response received from server.");
      }

      let data;
      try {
        data = JSON.parse(responseText);
        console.log(`Parsed data for ${name}:`, { 
          name: data?.name, 
          cid: data?.cid, 
          hasSmiles: !!data?.smiles 
        });
      } catch (parseError) {
        console.error("Failed to parse response as JSON:", parseError);
        console.error("Response text:", responseText);
        throw new Error("Invalid JSON response from server.");
      }
      
      if (!data || typeof data !== 'object') {
        throw new Error("Invalid substance data received.");
      }

      return data;
      
    } catch (fetchError) {
      console.error("Error in fetchSubstanceData:", fetchError);
      
      // Enhanced error detection and handling
      if (fetchError instanceof Error) {
        if (fetchError.message.includes('timeout')) {
          throw new Error(`Request timed out. The server may be experiencing high load. Please try again.`);
        }
        if (fetchError.message.includes('fetch') || fetchError.message.includes('network')) {
          throw new Error(`Network error occurred. Please check your connection and try again.`);
        }
        if (fetchError.message.includes('ENOTFOUND') || fetchError.message.includes('ECONNREFUSED')) {
          throw new Error(`Cannot connect to API server. Please try again later.`);
        }
      }
      
      throw fetchError;
    }
  }

  /**
   * Fetch substance data directly from PubChem (for server-side rendering)
   */
  private async fetchSubstanceDataFromPubChem(name: string): Promise<SubstanceData> {
    console.log(`[SERVER] Starting direct PubChem fetch for: ${name}`);
    
    // Try different PubChem search strategies
    const searchStrategies = [
      { type: 'name', value: name },
      { type: 'synonym', value: name }
    ];

    for (const strategy of searchStrategies) {
      try {
        console.log(`[SERVER] Trying PubChem ${strategy.type} search for: ${strategy.value}`);
        
        // First, search for the compound to get CID
        const searchUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/${strategy.type}/${encodeURIComponent(strategy.value)}/cids/JSON`;
        const searchResponse = await this.fetchWithTimeout(searchUrl, {}, 15000);
        
        if (!searchResponse.ok) {
          console.log(`[SERVER] ${strategy.type} search failed with status: ${searchResponse.status}`);
          continue;
        }

        const searchData = await searchResponse.json();
        const cids = searchData?.IdentifierList?.CID;
        
        if (!cids || cids.length === 0) {
          console.log(`[SERVER] No CIDs found for ${strategy.type}: ${strategy.value}`);
          continue;
        }

        const cid = cids[0].toString();
        console.log(`[SERVER] Found CID ${cid} for ${name}`);

        // Fetch detailed compound data using CID
        const detailUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/property/MolecularFormula,MolecularWeight,IUPACName,InChI,InChIKey,CanonicalSMILES,IsomericSMILES/JSON`;
        const detailResponse = await this.fetchWithTimeout(detailUrl, {}, 15000);
        
        if (!detailResponse.ok) {
          console.log(`[SERVER] Detail fetch failed for CID ${cid}: ${detailResponse.status}`);
          continue;
        }

        const detailData = await detailResponse.json();
        const properties = detailData?.PropertyTable?.Properties?.[0];
        
        if (!properties) {
          console.log(`[SERVER] No properties found for CID ${cid}`);
          continue;
        }

        // Fetch synonyms
        let synonyms: string[] = [];
        try {
          const synonymUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/synonyms/JSON`;
          const synonymResponse = await this.fetchWithTimeout(synonymUrl, {}, 10000);
          if (synonymResponse.ok) {
            const synonymData = await synonymResponse.json();
            synonyms = synonymData?.InformationList?.Information?.[0]?.Synonym || [];
          }
        } catch (err) {
          console.warn(`[SERVER] Failed to fetch synonyms for CID ${cid}:`, err);
        }

        const substanceData: SubstanceData = {
          name: name,
          cid: cid,
          molecular_formula: properties.MolecularFormula,
          molecular_weight: properties.MolecularWeight,
          iupac_name: properties.IUPACName,
          smiles: properties.CanonicalSMILES,
          isomeric_smiles: properties.IsomericSMILES,
          inchi: properties.InChI,
          inchi_key: properties.InChIKey,
          synonyms: synonyms.slice(0, 20) // Limit to first 20 synonyms
        };

        console.log(`[SERVER] Successfully fetched substance data from PubChem for: ${name}`);
        return substanceData;

      } catch (error) {
        console.error(`[SERVER] Error with ${strategy.type} search for ${strategy.value}:`, error);
        continue;
      }
    }

    throw new Error(`Substance "${name}" not found. Please check the name and try again.`);
  }

  /**
   * Fetch 3D SDF structure data with better error handling
   */
  private async fetchSdf3dData(substanceData: SubstanceData): Promise<string> {
    let sdf3dUrl: string;
    
    if (substanceData.cid) {
      sdf3dUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${substanceData.cid}/SDF?record_type=3d`;
    } else {
      sdf3dUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(substanceData.name)}/SDF?record_type=3d`;
    }

    try {
      const response = await this.fetchWithTimeout(sdf3dUrl, {
        next: { revalidate: 3600 }, // Cache for 1 hour
      }, 20000); // 20 second timeout

      if (response.ok) {
        return await response.text();
      } else if (response.status === 404) {
        console.debug(`3D structure not available for ${substanceData.name}`);
      } else {
        console.warn(`Failed to fetch SDF data for ${substanceData.name}: HTTP ${response.status}`);
      }
      
      return "";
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
      // Fetch extended properties with error handling
      const propsUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/property/InChI,InChIKey,CanonicalSMILES,IsomericSMILES,MolecularFormula,MolecularWeight,MonoisotopicMass,ExactMass,HeavyAtomCount,Charge,Complexity/JSON`;
      
      const propsResponse = await this.fetchWithTimeout(propsUrl, {
        next: { revalidate: 3600 }, // Cache for 1 hour
      }, 20000); // 20 second timeout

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
      } else {
        console.warn(`Failed to fetch additional properties for CID ${cid}: HTTP ${propsResponse.status}`);
      }

      // Fetch experimental properties from PubChem sections
      await this.fetchExperimentalProperties(cid, additionalData);

      // Fetch classification data with error handling
      try {
        const classificationUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/${cid}/JSON/?heading=Chemical%20Classification`;
        
        const classResponse = await this.fetchWithTimeout(classificationUrl, {
          next: { revalidate: 86400 }, // Cache for 24 hours
        }, 20000); // 20 second timeout

        if (classResponse.ok) {
          const classData = await classResponse.json();
          const classificationData = this.extractClassificationData(classData);
          if (classificationData && classificationData.length > 0) {
            additionalData.classification = classificationData;
          }
        } else if (classResponse.status === 404) {
          console.debug(`Chemical classification not available for CID ${cid}`);
        } else {
          console.warn(`Failed to fetch classification for CID ${cid}: HTTP ${classResponse.status}`);
        }
      } catch (classError) {
        console.warn(`Error fetching classification for CID ${cid}:`, classError);
      }

    } catch (error) {
      console.error(`Error fetching additional properties for CID ${cid}:`, error);
    }

    return additionalData;
  }

  /**
   * Fetch experimental physical and chemical properties with robust error handling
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
        return this.fetchPropertyWithRetry(cid, section);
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

      results.forEach((result: { section: string; data: PubChemResponse } | null) => {
        if (result?.data?.Record?.Section) {
          const extractedData = this.extractPropertyData(result.data, result.section);
          if (extractedData && extractedData.length > 0) {
            experimentalProperties[result.section] = extractedData;
          }
        }
      });

      // Only add experimental properties if we have some data
      if (Object.keys(experimentalProperties).length > 0) {
        additionalData.experimental_properties = experimentalProperties;
      }

    } catch (error) {
      console.error(`Error fetching experimental properties for CID ${cid}:`, error);
      // Don't throw - experimental properties are optional
    }
  }

  /**
   * Extract property data from PubChem section response
   */
  private extractPropertyData(data: PubChemResponse, sectionName: string): Array<{
    name: string;
    value: string;
    description?: string;
    reference?: string;
  }> | null {
    try {
      if (!data?.Record?.Section) return null;

      const findSection = (sections: PubChemSection[], targetHeading: string): PubChemSection | null => {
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
        return targetSection.Information.map((info) => ({
          name: info.Name || sectionName,
          value: this.extractValue(info.Value),
          description: info.Description || undefined,
          reference: info.ReferenceNumber || undefined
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
  private extractValue(value: string | { StringWithMarkup?: Array<{ String: string }>; Number?: number; Unit?: string; } | undefined): string {
    if (!value) return '';
    
    if (typeof value === 'object' && value !== null) {
      if ('StringWithMarkup' in value && value.StringWithMarkup) {
        return value.StringWithMarkup.map((item: { String: string }) => item.String).join(' ');
      }
      
      if ('Number' in value && value.Number !== undefined) {
        return value.Number.toString() + (value.Unit ? ` ${value.Unit}` : '');
      }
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
  private extractClassificationData(classData: PubChemResponse): Array<{ name: string; value: string }> | null {
    try {
      if (classData?.Record?.Section) {
        const sections = classData.Record.Section;
        const classificationSection = sections.find((section: PubChemSection) => 
          section.TOCHeading === "Chemical Classification"
        );
        
        if (classificationSection?.Information) {
          return classificationSection.Information.map((info) => ({
            name: info.Name || '',
            value: typeof info.Value === 'object' && info.Value !== null && 'StringWithMarkup' in info.Value && info.Value.StringWithMarkup
              ? info.Value.StringWithMarkup[0]?.String || ''
              : typeof info.Value === 'string' ? info.Value : ''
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
   * Main method to fetch complete substance information with comprehensive logging
   */
  async getCompleteSubstanceData(name: string): Promise<SubstanceData> {
    const isClientSide = typeof window !== 'undefined';
    console.log(`[${isClientSide ? 'CLIENT' : 'SERVER'}] Starting getCompleteSubstanceData for: "${name}"`);
    
    try {
      // Fetch basic substance data
      console.log(`[${isClientSide ? 'CLIENT' : 'SERVER'}] Step 1: Fetching basic substance data...`);
      const substanceData = await this.fetchSubstanceData(name);
      console.log(`[${isClientSide ? 'CLIENT' : 'SERVER'}] Step 1 completed successfully`);
      
      // Validate basic data
      console.log(`[${isClientSide ? 'CLIENT' : 'SERVER'}] Step 2: Validating substance data...`);
      this.validateSubstanceData(substanceData);
      console.log(`[${isClientSide ? 'CLIENT' : 'SERVER'}] Step 2 completed successfully`);

      // Fetch additional data in parallel
      console.log(`[${isClientSide ? 'CLIENT' : 'SERVER'}] Step 3: Fetching additional data in parallel...`);
      const [sdf3d, additionalProps] = await Promise.all([
        this.fetchSdf3dData(substanceData).catch(err => {
          console.warn(`[${isClientSide ? 'CLIENT' : 'SERVER'}] SDF3D fetch failed:`, err.message);
          return '';
        }),
        substanceData.cid ? this.fetchAdditionalProperties(substanceData.cid).catch(err => {
          console.warn(`[${isClientSide ? 'CLIENT' : 'SERVER'}] Additional properties fetch failed:`, err.message);
          return {};
        }) : Promise.resolve({})
      ]);
      console.log(`[${isClientSide ? 'CLIENT' : 'SERVER'}] Step 3 completed successfully`);

      // Combine all data
      const completeData: SubstanceData = {
        ...substanceData,
        ...additionalProps,
        sdf3d
      };

      console.log(`[${isClientSide ? 'CLIENT' : 'SERVER'}] Successfully completed getCompleteSubstanceData for: "${name}"`);
      return completeData;

    } catch (error) {
      console.error(`[${isClientSide ? 'CLIENT' : 'SERVER'}] Error in getCompleteSubstanceData for "${name}":`, error);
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

  /**
   * Health check method to test API connectivity
   */
  async healthCheck(): Promise<{ status: 'ok' | 'error'; message: string; details?: Record<string, unknown> }> {
    try {
      // Test internal API
      const internalApiUrl = `${this.baseUrl}/api/substance/water`;
      console.log(`Testing internal API: ${internalApiUrl}`);
      
      const response = await this.fetchWithTimeout(internalApiUrl, {}, 10000);
      
      if (response.ok) {
        return { 
          status: 'ok', 
          message: 'API connectivity test passed',
          details: { 
            baseUrl: this.baseUrl,
            responseStatus: response.status 
          }
        };
      } else {
        return { 
          status: 'error', 
          message: `API returned status ${response.status}`,
          details: { 
            baseUrl: this.baseUrl,
            responseStatus: response.status 
          }
        };
      }
    } catch (error) {
      return { 
        status: 'error', 
        message: `API connectivity test failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        details: { 
          baseUrl: this.baseUrl,
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      };
    }
  }

  /**
   * Fetch a property with retry logic and better error handling
   */
  private async fetchPropertyWithRetry(cid: string, section: string, maxRetries: number = 2): Promise<{ section: string; data: PubChemResponse } | null> {
    const cleanSection = section.replace(/%20/g, ' ').replace(/%27/g, "'");
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/${cid}/JSON/?heading=${section}`;
        console.log(`Fetching ${cleanSection} for CID ${cid}, attempt ${attempt + 1}`);
        
        const response = await this.fetchWithTimeout(url, {
          next: { revalidate: 3600 },
        }, 20000); // 20 second timeout for PubChem
        
        // Handle different status codes appropriately
        if (response.status === 404) {
          // Property doesn't exist for this compound - not an error
          console.debug(`Property ${cleanSection} not available for CID ${cid}`);
          return null;
        }
        
        if (response.status === 503) {
          // Service unavailable - retry with exponential backoff
          if (attempt < maxRetries) {
            const delay = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s
            console.warn(`PubChem service unavailable for ${cleanSection}, retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries + 1})`);
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }
          console.warn(`PubChem service unavailable for ${cleanSection} after ${maxRetries + 1} attempts`);
          return null;
        }
        
        if (response.status === 400) {
          // Bad request - likely malformed query, don't retry
          console.warn(`Invalid request for property ${cleanSection} (CID: ${cid})`);
          return null;
        }
        
        if (!response.ok) {
          // Other HTTP errors
          console.warn(`HTTP ${response.status} error fetching ${cleanSection} for CID ${cid}`);
          if (attempt < maxRetries) {
            const delay = Math.pow(2, attempt) * 1000;
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }
          return null;
        }
        
        const data = await response.json();
        console.log(`Successfully fetched ${cleanSection} for CID ${cid}`);
        return { section: cleanSection, data };
        
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error(`Error fetching ${cleanSection} (attempt ${attempt + 1}):`, errorMessage);
        
        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 1000;
          console.warn(`Retrying ${cleanSection} in ${delay}ms due to error: ${errorMessage}`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        console.error(`Failed to fetch ${cleanSection} after ${maxRetries + 1} attempts:`, error);
        return null;
      }
    }
    
    return null;
  }

  /**
   * Enhanced fetch with timeout and better error handling
   */
  private async fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs: number = 30000): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'User-Agent': 'Molexis/1.0 (https://molexis.com)',
          'Accept': 'application/json',
          ...options.headers,
        },
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Request timeout after ${timeoutMs}ms`);
      }
      throw error;
    }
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
