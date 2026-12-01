import { NextResponse } from 'next/server';
import { isAdmin } from '../../lib/auth';
import { newId, readCollection, writeCollection } from '../../lib/store';
import { getYouTubeId, type Video } from '../../lib/types';

export const dynamic = 'force-dynamic';

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

export async function GET() {
  return NextResponse.json(await readCollection('videos'));
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const body = await request.json();
  const youtubeUrl = String(body.youtubeUrl ?? '').trim();
  if (!getYouTubeId(youtubeUrl)) {
    return NextResponse.json({ error: 'Please enter a valid YouTube link.' }, { status: 400 });
  }
  const video: Video = {
    id: newId(),
    title: String(body.title ?? '').trim(),
    youtubeUrl,
    createdAt: new Date().toISOString(),
  };
  const videos = await readCollection('videos');
  await writeCollection('videos', [...videos, video]);
  return NextResponse.json(video, { status: 201 });
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const body = await request.json();
  const youtubeUrl = String(body.youtubeUrl ?? '').trim();
  if (!getYouTubeId(youtubeUrl)) {
    return NextResponse.json({ error: 'Please enter a valid YouTube link.' }, { status: 400 });
  }
  const videos = await readCollection('videos');
  const idx = videos.findIndex((v) => v.id === body.id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  videos[idx] = { ...videos[idx], title: String(body.title ?? '').trim(), youtubeUrl };
  await writeCollection('videos', videos);
  return NextResponse.json(videos[idx]);
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await request.json();
  const videos = await readCollection('videos');
  await writeCollection('videos', videos.filter((v) => v.id !== id));
  return NextResponse.json({ success: true });
}
