// web/src/app/api/chronicling-america/route.ts
import { NextResponse } from 'next/server';
import { fetchNewspapers } from '@/lib/chroniclingAmerica';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const year = parseInt(searchParams.get('year') || '', 10);
  const month = searchParams.get('month') ? parseInt(searchParams.get('month') || '', 10) : undefined;
  const day = searchParams.get('day') ? parseInt(searchParams.get('day') || '', 10) : undefined;
  const keywords = searchParams.get('keywords') || undefined;

  if (isNaN(year)) {
    return NextResponse.json({ error: 'Year is required and must be a number.' }, { status: 400 });
  }

  try {
    const newspapers = await fetchNewspapers(year, month, day, keywords);
    console.log("API Route - Number of newspapers fetched:", newspapers.length); // Log the count
    return NextResponse.json(newspapers);
  } catch (error) {
    console.error("API route error:", error);
    return NextResponse.json({ error: 'Failed to fetch newspapers.' }, { status: 500 });
  }
}
