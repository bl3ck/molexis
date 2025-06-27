import { NextRequest, NextResponse } from 'next/server';
import { getCompleteSubstanceData } from '@/lib/api';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await context.params;
    
    console.log(`[Test API] Testing substance data fetch for: ${name}`);
    
    // Try to fetch the substance data
    const substanceData = await getCompleteSubstanceData(name);
    
    console.log(`[Test API] Successfully fetched data for: ${name}`);
    
    return NextResponse.json({
      status: 'success',
      timestamp: new Date().toISOString(),
      name: name,
      data: {
        name: substanceData.name,
        cid: substanceData.cid,
        molecular_formula: substanceData.molecular_formula,
        molecular_weight: substanceData.molecular_weight,
        smiles: substanceData.smiles,
        hasSmiles: !!substanceData.smiles,
        hasSdf3d: !!substanceData.sdf3d,
        hasExperimentalProps: !!substanceData.experimental_properties,
        experimentalPropCount: substanceData.experimental_properties 
          ? Object.keys(substanceData.experimental_properties).length 
          : 0
      }
    });

  } catch (error) {
    console.error(`[Test API] Error for ${context}:`, error);
    
    return NextResponse.json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        type: error instanceof Error ? error.constructor.name : 'Unknown'
      }
    }, { status: 500 });
  }
}
