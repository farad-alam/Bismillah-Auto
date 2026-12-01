import { NextResponse } from 'next/server';
import { checkPassword, createToken, COOKIE_NAME, cookieOptions } from '../../../lib/auth';

export async function POST(request: Request) {
  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'ADMIN_PASSWORD is not configured on the server.' }, { status: 500 });
  }
  const { password } = await request.json().catch(() => ({ password: '' }));
  if (typeof password !== 'string' || !checkPassword(password)) {
    return NextResponse.json({ error: 'Invalid password.' }, { status: 401 });
  }
  const res = NextResponse.json({ success: true });
  res.cookies.set(COOKIE_NAME, createToken(), cookieOptions);
  return res;
}
