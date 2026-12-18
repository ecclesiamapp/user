import { NextResponse } from 'next/server';
import { getSaintOfTheDay } from '@/lib/saint-of-the-day';

export async function GET() {
  const saint = getSaintOfTheDay();

  return NextResponse.json(saint, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
    },
  });
}
