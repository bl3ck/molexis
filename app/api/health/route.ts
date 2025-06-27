import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Test if we can make external API calls
    const pubchemResponse = await fetch('https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/water/JSON', {
      headers: {
        'User-Agent': 'Molexis/1.0 (https://molexis.com)',
      },
    });

    return NextResponse.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'unknown',
      pubchem_status: pubchemResponse.ok ? 'accessible' : `error_${pubchemResponse.status}`,
      baseUrl: process.env.VERCEL_URL 
        ? `https://${process.env.VERCEL_URL}`
        : process.env.NEXTAUTH_URL || 'http://localhost:3000'
    });
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'unknown',
      error: error instanceof Error ? error.message : 'Unknown error',
      baseUrl: process.env.VERCEL_URL 
        ? `https://${process.env.VERCEL_URL}`
        : process.env.NEXTAUTH_URL || 'http://localhost:3000'
    }, { status: 500 });
  }
}
