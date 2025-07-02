import { NextRequest, NextResponse } from 'next/server';

/**
 * Enhanced substance API that prioritizes Flask API over PubChem for reliability
 * This route now tries Flask API first, then falls back to PubChem only if necessary
 */

/**
 * Detect if input is SMILES, CID, or compound name
 */
function detectInputType(inputString: string): 'cid' | 'smiles' | 'name' {
  // Check if it's a CID (all digits)
  if (/^\d+$/.test(inputString)) {
    return 'cid';
  }
  
  // Enhanced SMILES detection
  if (/^[A-Za-z0-9@+\-\[\]\(\)=#$\\/%.]+$/.test(inputString) && 
      /[A-Z][a-z]?|\[|\]|\(|\)|=|#/.test(inputString) &&
      inputString.length > 2) {
    return 'smiles';
  }
  
  return 'name';
}

/**
 * Try to fetch substance data from the Flask API first
 */
async function fetchFromFlaskAPI(query: string) {
  try {
    const flaskApiUrl = process.env.FLASK_API_URL || 'http://localhost:8080';
    const url = `${flaskApiUrl}/resolve-molecule`;
    
    console.log(`Trying Flask API for: ${query}`);
    
    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Molexis-NextJS/1.0',
      },
      body: JSON.stringify({ query }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Flask API returned ${response.status}`);
    }

    const data = await response.json();
    
    // Convert Flask API response to our expected format
    if (data.smiles && data.rdkit) {
      const result = {
        name: data.query,
        cid: data.pubchem?.pubchem_cid?.toString() || null,
        smiles: data.smiles,
        iupac_name: data.rdkit.canonical_smiles || data.pubchem?.iupac_name,
        molecular_formula: data.rdkit.molecular_formula,
        molecular_weight: data.rdkit.molecular_weight,
        inchi: data.rdkit.inchi,
        inchi_key: data.rdkit.inchi_key,
        isomeric_smiles: data.rdkit.canonical_smiles,
        // Additional Flask API data
        flask_api_data: {
          rdkit: data.rdkit,
          chembl: data.chembl,
          targets: data.targets
        }
      };
      
      console.log(`✅ Flask API success for: ${query}`);
      return result;
    }
    
    throw new Error('Flask API returned incomplete data');
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.warn(`❌ Flask API failed for ${query}:`, errorMessage);
    return null;
  }
}

/**
 * Fetch compound data from PubChem with retry logic (fallback only)
 */
async function fetchCompoundData(query: string, inputType: string, maxRetries: number = 2) {
  const baseUrl = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound';
  let url: string;
  
  switch (inputType) {
    case 'cid':
      url = `${baseUrl}/cid/${query}/JSON`;
      break;
    case 'smiles':
      url = `${baseUrl}/smiles/${encodeURIComponent(query)}/JSON`;
      break;
    default:
      url = `${baseUrl}/name/${encodeURIComponent(query)}/JSON`;
  }
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Molexis/1.0 (https://molexis.com)',
        },
      });
      
      if (response.ok) {
        return await response.json();
      }
      
      if (response.status === 404) {
        throw new Error('Compound not found');
      }
      
      if (response.status === 503 && attempt < maxRetries) {
        // Service unavailable - retry with exponential backoff
        const delay = Math.pow(2, attempt) * 1000;
        console.warn(`PubChem service unavailable, retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries + 1})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      throw new Error(`PubChem API error: ${response.status}`);
      
    } catch (error) {
      if (attempt < maxRetries && error instanceof Error && error.message.includes('fetch')) {
        const delay = Math.pow(2, attempt) * 1000;
        console.warn(`Network error, retrying in ${delay}ms:`, error.message);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
}

/**
 * Fetch additional properties from PubChem with error handling
 */
async function fetchAdditionalProperties(cid: string) {
  const propsUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/property/InChI,InChIKey,CanonicalSMILES,IsomericSMILES,MolecularFormula,MolecularWeight,MonoisotopicMass,ExactMass,HeavyAtomCount,Charge,Complexity/JSON`;
  
  try {
    const response = await fetch(propsUrl, {
      headers: {
        'User-Agent': 'Molexis/1.0 (https://molexis.com)',
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      if (data?.PropertyTable?.Properties?.[0]) {
        return data.PropertyTable.Properties[0];
      }
    } else {
      console.warn(`Failed to fetch additional properties for CID ${cid}: HTTP ${response.status}`);
    }
  } catch (error) {
    console.error('Error fetching additional properties:', error);
  }
  
  return null;
}

/**
 * Fetch experimental properties from PubChem with error handling
 * Note: Currently unused but kept for future enhancement
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function fetchExperimentalProperties(cid: string) {
  const sectionsUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/${cid}/JSON`;
  
  try {
    const response = await fetch(sectionsUrl, {
      headers: {
        'User-Agent': 'Molexis/1.0 (https://molexis.com)',
      }
    });
    
    if (response.ok) {
      await response.json();
      // Extract experimental properties (simplified)
      return {};
    } else {
      console.warn(`Failed to fetch experimental properties for CID ${cid}: HTTP ${response.status}`);
    }
  } catch (error) {
    console.error('Error fetching experimental properties:', error);
  }
  
  return {};
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ query: string }> }
) {
  try {
    const { query } = await context.params;
    
    if (!query) {
      return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 });
    }

    console.log(`🔍 Substance API request for: ${query}`);

    // **STEP 1: Try Flask API first (most reliable, comprehensive data)**
    const flaskResult = await fetchFromFlaskAPI(query);
    if (flaskResult) {
      console.log(`✅ Returning Flask API data for: ${query}`);
      return NextResponse.json(flaskResult);
    }

    console.log(`⚠️ Flask API failed, falling back to PubChem for: ${query}`);

    // **STEP 2: Fallback to PubChem only if Flask API fails**
    const inputType = detectInputType(query);
    const pubchemData = await fetchCompoundData(query, inputType);
    
    if (!pubchemData?.PC_Compounds?.[0]) {
      return NextResponse.json({ error: 'Compound not found' }, { status: 404 });
    }
    
    const compound = pubchemData.PC_Compounds[0];
    const cid = compound.id?.id?.cid?.toString();
    
    if (!cid) {
      return NextResponse.json({ error: 'Invalid compound data' }, { status: 500 });
    }
    
    // Extract basic properties from PubChem
    const props = compound.props || [];
    
    // Helper function to find property by URN
    const findProp = (urn: string) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const prop = props.find((p: any) => p.urn?.label === urn);
      return prop?.value?.sval || prop?.value?.fval || prop?.value?.ival;
    };
    
    // Build response data (minimal, essential data only)
    const responseData = {
      cid,
      name: findProp('IUPAC Name') || findProp('Title') || query,
      smiles: findProp('SMILES') || findProp('Canonical SMILES'),
      iupac_name: findProp('IUPAC Name'),
      molecular_formula: findProp('Molecular Formula'),
      molecular_weight: findProp('Molecular Weight'),
      synonyms: compound.synonyms || [],
      source: 'pubchem_fallback' // Mark this as fallback data
    };

    // **Optional: Try to get additional PubChem properties (non-critical)**
    try {
      const additionalProps = await fetchAdditionalProperties(cid);
      if (additionalProps) {
        Object.assign(responseData, {
          inchi: additionalProps.InChI,
          inchi_key: additionalProps.InChIKey,
          isomeric_smiles: additionalProps.IsomericSMILES,
          monoisotopic_mass: additionalProps.MonoisotopicMass,
          exact_mass: additionalProps.ExactMass,
          heavy_atom_count: additionalProps.HeavyAtomCount,
          charge: additionalProps.Charge,
          complexity: additionalProps.Complexity,
        });
      }
    } catch (error) {
      console.warn(`Non-critical: Additional properties failed for ${query}:`, error);
      // Don't fail the whole request for additional properties
    }

    console.log(`✅ Returning PubChem fallback data for: ${query}`);
    return NextResponse.json(responseData);
    
  } catch (error) {
    console.error('❌ Error in substance API:', error);
    
    if (error instanceof Error) {
      if (error.message === 'Compound not found') {
        return NextResponse.json({ error: 'Compound not found' }, { status: 404 });
      }
    }
    
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
}
