import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getUserRecord, upsertUserRecord } from '@/lib/db/postgres';

export async function GET() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ synced: false, reason: 'no-database', data: null });
  }
  const record = await getUserRecord(email);
  return NextResponse.json({ synced: true, data: record?.data ?? null });
}

export async function POST(request: Request) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ synced: false, reason: 'no-database' });
  }
  try {
    const body = await request.json();
    await upsertUserRecord(email, session.user?.name, session.user?.image, body);
    return NextResponse.json({ synced: true });
  } catch {
    return NextResponse.json({ error: 'Invalid sync payload' }, { status: 400 });
  }
}
