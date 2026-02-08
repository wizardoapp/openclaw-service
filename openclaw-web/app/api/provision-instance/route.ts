/**
 * API route: POST /api/provision-instance
 * Proxy to backend provisioning service
 */

import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Get request body
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: 'Invalid request body' },
        { status: 400 }
      );
    }

    // Validate body is an object
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { message: 'Request body must be a JSON object' },
        { status: 400 }
      );
    }

    // Forward to backend API
    const response = await fetch(`${BACKEND_URL}/api/provision-instance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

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
    console.error('Provision instance error:', error);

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
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
