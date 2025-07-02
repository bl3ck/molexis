import { NextRequest, NextResponse } from 'next/server';

/**
 * API route to proxy 3D structure requests to the Flask API
 * This allows the frontend to get RDKit-generated 3D structures instead of PubChem
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request body
    if (!body.smiles) {
      return NextResponse.json(
        { error: 'Missing required field: smiles' },
        { status: 400 }
      );
    }

    // Get Flask API URL from environment or use default
    const flaskApiUrl = process.env.FLASK_API_URL || 'http://localhost:8080';
    const apiUrl = `${flaskApiUrl}/get-3d-structure`;

    console.log(`Proxying 3D structure request to Flask API: ${apiUrl}`);

    // Forward request to Flask API
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Molexis-NextJS-Proxy/1.0',
      },
      body: JSON.stringify({
        smiles: body.smiles,
        format: body.format || 'sdf',
        conformers: body.conformers || 1
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Flask API error: ${response.status} - ${errorText}`);
      
      return NextResponse.json(
        { 
          error: 'Failed to generate 3D structure',
          details: errorText,
          status: 'error'
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Return the Flask API response
    return NextResponse.json(data);

  } catch (error) {
    console.error('Error in get-3d-structure proxy:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
        status: 'error'
      },
      { status: 500 }
    );
  }
}

// Handle preflight OPTIONS requests for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
