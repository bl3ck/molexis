import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ smiles: string }> }
) {
  try {
    const { smiles } = await context.params;
    
    if (!smiles) {
      return NextResponse.json({ error: 'SMILES parameter is required' }, { status: 400 });
    }
    
    // Call PubChem to get compound info from SMILES
    const pubchemUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/${encodeURIComponent(smiles)}/JSON`;
    
    const response = await fetch(pubchemUrl, {
      headers: {
        'User-Agent': 'Molexis/1.0 (https://molexis.com)',
      },
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json({ error: 'Compound not found for given SMILES' }, { status: 404 });
      }
      return NextResponse.json({ error: 'PubChem API error' }, { status: 500 });
    }
    
    const data = await response.json();
    
    if (!data?.PC_Compounds?.[0]) {
      return NextResponse.json({ error: 'No compound found' }, { status: 404 });
    }
    
    const compound = data.PC_Compounds[0];
    const props = compound.props || [];
    
    // Helper function to find property by URN
    const findProp = (urn: string) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const prop = props.find((p: any) => p.urn?.label === urn);
      return prop?.value?.sval || prop?.value?.fval || prop?.value?.ival;
    };
    
    // Get the name - prefer IUPAC name, then title, then first synonym
    const name = findProp('IUPAC Name') || 
                 findProp('Title') || 
                 (compound.synonyms && compound.synonyms[0]) ||
                 smiles; // fallback to SMILES if no name found
    
    return NextResponse.json({ name });
    
  } catch (error) {
    console.error('Error in smiles-to-name API:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
}
