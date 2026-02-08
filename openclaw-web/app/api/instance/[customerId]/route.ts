/**
 * API route: GET /api/instance/[customerId]
 * Get instance status from backend
 */

import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

type RouteParams = {
  params: {
    customerId: string;
  };
};

export async function GET(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    const { customerId } = params;

    // Validate customerId
    if (!customerId || typeof customerId !== 'string') {
      return NextResponse.json(
        { message: 'Invalid customer ID' },
        { status: 400 }
      );
    }

    // Forward to backend API
    const response = await fetch(
      `${BACKEND_URL}/api/instance/${encodeURIComponent(customerId)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    // Get response data
    let data: unknown;
    try {
      data = await response.json();
    } catch {
      return NextResponse.json(
        { message: 'Invalid response from backend' },
        { status: 502 }
      );
    }

    // Forward response status
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Get instance status error:', error);

    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Add CORS headers for development
export async function OPTIONS(request: NextRequest): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
