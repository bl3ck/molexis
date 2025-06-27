import { NextRequest, NextResponse } from 'next/server';

// Configure SSL context for PubChemPy requests (Node.js equivalent)
process.env["NODE_TLS_REJECT_UNAUTHORIZED"] = "0";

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
 * Fetch compound data from PubChem with retry logic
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
 */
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
    
    // Detect input type
    const inputType = detectInputType(query);
    
    // Fetch compound data from PubChem
    const pubchemData = await fetchCompoundData(query, inputType);
    
    if (!pubchemData?.PC_Compounds?.[0]) {
      return NextResponse.json({ error: 'Compound not found' }, { status: 404 });
    }
    
    const compound = pubchemData.PC_Compounds[0];
    const cid = compound.id?.id?.cid?.toString();
    
    if (!cid) {
      return NextResponse.json({ error: 'Invalid compound data' }, { status: 500 });
    }
    
    // Extract basic properties
    const props = compound.props || [];
    
    // Helper function to find property by URN
    const findProp = (urn: string) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const prop = props.find((p: any) => p.urn?.label === urn);
      return prop?.value?.sval || prop?.value?.fval || prop?.value?.ival;
    };
    
    // Build response data
    const responseData = {
      cid,
      name: findProp('IUPAC Name') || findProp('Title') || query,
      smiles: findProp('SMILES') || findProp('Canonical SMILES'),
      iupac_name: findProp('IUPAC Name'),
      molecular_formula: findProp('Molecular Formula'),
      molecular_weight: findProp('Molecular Weight'),
      synonyms: compound.synonyms || [],
    };
    
    // Fetch additional properties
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
    
    // Fetch experimental properties
    const experimentalProps = await fetchExperimentalProperties(cid);
    if (experimentalProps && Object.keys(experimentalProps).length > 0) {
      Object.assign(responseData, {
        experimental_properties: experimentalProps
      });
    }
    
    return NextResponse.json(responseData);
    
  } catch (error) {
    console.error('Error in substance API:', error);
    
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
