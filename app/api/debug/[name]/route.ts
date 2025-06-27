import { NextRequest, NextResponse } from 'next/server';
import { getCompleteSubstanceData } from '@/lib/api';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await context.params;
    
    const debugInfo = {
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      vercel_url: process.env.VERCEL_URL,
      nextauth_url: process.env.NEXTAUTH_URL,
      request_url: request.url,
      user_agent: request.headers.get('user-agent'),
      substance_name: name,
    };

    console.log('Debug info:', debugInfo);

    // Try to fetch the substance data with full error details
    const substanceData = await getCompleteSubstanceData(name);
    
    return NextResponse.json({
      status: 'success',
      debug: debugInfo,
      data: {
        name: substanceData.name,
        cid: substanceData.cid,
        hasSmiles: !!substanceData.smiles,
        hasSdf3d: !!substanceData.sdf3d,
        hasExperimentalProps: !!substanceData.experimental_properties
      }
    });

  } catch (error) {
    const errorInfo = {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      type: error instanceof Error ? error.constructor.name : 'Unknown'
    };

    console.error('Debug endpoint error:', errorInfo);

    return NextResponse.json({
      status: 'error',
      debug: {
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV,
        vercel_url: process.env.VERCEL_URL,
        nextauth_url: process.env.NEXTAUTH_URL,
        request_url: request.url,
      },
      error: errorInfo
    }, { status: 500 });
  }
}
