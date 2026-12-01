import fs from 'fs';
import path from 'path';
import { productData } from '../../public/data';
import type { Category, Product, Video } from './types';

type Collections = {
  categories: Category[];
  products: Product[];
  videos: Video[];
};

// First-run content: the existing MotoLock product, so nothing disappears from the site.
function seed<K extends keyof Collections>(key: K): Collections[K] {
  const m = productData.motolock;
  const data: Collections = {
    categories: [{ id: 'motolock', name: m.brand }],
    products: [
      {
        id: m.id,
        name: m.name,
        brand: m.brand,
        categoryId: 'motolock',
        price: m.price,
        originalPrice: m.originalPrice,
        warranty: m.warranty,
        description: m.description,
        images: m.images.map((i) => i.url),
        visible: true,
        createdAt: new Date(0).toISOString(),
      },
    ],
    videos: [],
  };
  return data[key];
}

const useBlobs = !!process.env.NETLIFY || !!process.env.NETLIFY_BLOBS_CONTEXT;
const localFile = path.join(process.cwd(), '.local-data.json');

export async function readCollection<K extends keyof Collections>(key: K): Promise<Collections[K]> {
  try {
    if (useBlobs) {
      const { getStore } = await import('@netlify/blobs');
      const value = await getStore('site-data').get(key, { type: 'json' });
      return (value as Collections[K]) ?? seed(key);
    }
    if (!fs.existsSync(localFile)) return seed(key);
    const all = JSON.parse(fs.readFileSync(localFile, 'utf-8'));
    return (all[key] as Collections[K]) ?? seed(key);
  } catch (e) {
    console.error('readCollection failed', key, e);
    return seed(key);
  }
}

export async function writeCollection<K extends keyof Collections>(key: K, value: Collections[K]) {
  if (useBlobs) {
    const { getStore } = await import('@netlify/blobs');
    await getStore('site-data').setJSON(key, value);
    return;
  }
  const all = fs.existsSync(localFile) ? JSON.parse(fs.readFileSync(localFile, 'utf-8')) : {};
  all[key] = value;
  fs.writeFileSync(localFile, JSON.stringify(all, null, 2));
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
