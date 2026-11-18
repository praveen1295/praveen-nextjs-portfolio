import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'Praveen Next.js App Router Portfolio API',
  });
}
