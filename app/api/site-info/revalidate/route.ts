import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { SITE_INFO_CACHE_TAG } from '@/services/api/site-info';

export async function POST() {
  try {
    revalidateTag(SITE_INFO_CACHE_TAG, { expire: 0 });
    return NextResponse.json({ revalidated: true });
  } catch (error) {
    console.error('Failed to revalidate site info cache:', error);
    return NextResponse.json({ revalidated: false }, { status: 500 });
  }
}
