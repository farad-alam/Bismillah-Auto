import { NextResponse } from 'next/server';
import { isAdmin } from '../../lib/auth';
import { newId, readCollection, writeCollection } from '../../lib/store';
import type { Product } from '../../lib/types';

export const dynamic = 'force-dynamic';

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

function clean(input: unknown): Omit<Product, 'id' | 'createdAt'> | null {
  const body = (input ?? {}) as Record<string, unknown>;
  const name = String(body.name ?? '').trim();
  if (!name) return null;
  return {
    name,
    brand: String(body.brand ?? '').trim(),
    categoryId: String(body.categoryId ?? ''),
    price: Math.max(0, Number(body.price) || 0),
    originalPrice: Math.max(0, Number(body.originalPrice) || 0),
    warranty: String(body.warranty ?? '').trim(),
    description: String(body.description ?? '').trim(),
    images: Array.isArray(body.images) ? body.images.map(String).filter(Boolean) : [],
    visible: body.visible !== false,
  };
}

export async function GET() {
  const products = await readCollection('products');
  return NextResponse.json(await isAdmin() ? products : products.filter((p) => p.visible));
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const data = clean(await request.json());
  if (!data) return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
  const products = await readCollection('products');
  const product: Product = { ...data, id: newId(), createdAt: new Date().toISOString() };
  await writeCollection('products', [...products, product]);
  return NextResponse.json(product, { status: 201 });
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const body = await request.json();
  const data = clean(body);
  if (!data) return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
  const products = await readCollection('products');
  const idx = products.findIndex((p) => p.id === body.id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  products[idx] = { ...products[idx], ...data };
  await writeCollection('products', products);
  return NextResponse.json(products[idx]);
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await request.json();
  const products = await readCollection('products');
  await writeCollection('products', products.filter((p) => p.id !== id));
  return NextResponse.json({ success: true });
}
