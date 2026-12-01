export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  price: number;
  originalPrice: number;
  warranty: string;
  description: string;
  images: string[];
  visible: boolean;
  createdAt: string;
}

export interface Video {
  id: string;
  title: string;
  youtubeUrl: string;
  createdAt: string;
}

export function getYouTubeId(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return m ? m[1] : null;
}
