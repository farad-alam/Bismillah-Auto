import { NextResponse } from 'next/server';
import { isAdmin } from '../../lib/auth';
import { newId, readCollection, writeCollection } from '../../lib/store';

export const dynamic = 'force-dynamic';

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

export async function GET() {
  return NextResponse.json(await readCollection('categories'));
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const name = String((await request.json()).name ?? '').trim();
  if (!name) return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
  const categories = await readCollection('categories');
  const category = { id: newId(), name };
  await writeCollection('categories', [...categories, category]);
  return NextResponse.json(category, { status: 201 });
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const { id, name } = await request.json();
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
  const categories = await readCollection('categories');
  const idx = categories.findIndex((c) => c.id === id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  categories[idx] = { ...categories[idx], name: trimmed };
  await writeCollection('categories', categories);
  return NextResponse.json(categories[idx]);
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await request.json();
  const products = await readCollection('products');
  if (products.some((p) => p.categoryId === id)) {
    return NextResponse.json(
      { error: 'This category still has products. Move or delete them first.' },
      { status: 409 }
    );
  }
  const categories = await readCollection('categories');
  await writeCollection('categories', categories.filter((c) => c.id !== id));
  return NextResponse.json({ success: true });
}
