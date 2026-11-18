import { NextResponse } from 'next/server';
import { getPortfolioData } from '@/lib/portfolioService';

export async function GET() {
  const data = await getPortfolioData();
  return NextResponse.json({ success: true, ...data });
}
