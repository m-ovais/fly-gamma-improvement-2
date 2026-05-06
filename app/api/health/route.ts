import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'flygamma-web',
    timestamp: new Date().toISOString(),
  });
}
