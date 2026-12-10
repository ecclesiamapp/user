import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAuthenticatedAdmin } from '@/lib/security/serverAuth';
import type { UserRole } from '@/types';

const BRAND_ALLOWED_ROLES: UserRole[] = [
  'superadmin',
  'paroco',
  'secretaria',
  'pascom',
];

export async function POST(request: NextRequest) {
  const auth = await requireAuthenticatedAdmin({
    allowedRoles: BRAND_ALLOWED_ROLES,
    request,
  });
  if (!auth.ok) {
    return auth.response;
  }

  revalidateTag('parish-brand', { expire: 0 });
  revalidatePath('/', 'layout');
  revalidatePath('/manifest.webmanifest');

  return NextResponse.json({ revalidated: true });
}
