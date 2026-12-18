import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get('token_hash');
  const code = searchParams.get('code');
  const type = searchParams.get('type');

  if ((!tokenHash && !code) || (tokenHash && type !== 'invite')) {
    return NextResponse.redirect(new URL('/login?error=invalid-invitation', request.url));
  }

  const supabase = await createClient();
  const { error } = tokenHash
    ? await supabase.auth.verifyOtp({
        type: type as EmailOtpType,
        token_hash: tokenHash,
      })
    : await supabase.auth.exchangeCodeForSession(code!);

  if (error) {
    return NextResponse.redirect(new URL('/login?error=expired-invitation', request.url));
  }

  return NextResponse.redirect(new URL('/auth/accept', request.url));
}
