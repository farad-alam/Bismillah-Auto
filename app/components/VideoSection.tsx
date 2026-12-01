import React from 'react';
import { getYouTubeId, type Video } from '../lib/types';

export default function VideoSection({ videos }: { videos: Video[] }) {
  const playable = videos.filter((v) => getYouTubeId(v.youtubeUrl));
  if (playable.length === 0) return null;

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Product Videos</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            ভিডিওতে দেখুন আমাদের পণ্য ও ইনস্টলেশন
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {playable.map((v) => (
            <div key={v.id} className="bg-slate-50 rounded-2xl overflow-hidden shadow-md">
              <div className="relative aspect-video">
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube-nocookie.com/embed/${getYouTubeId(v.youtubeUrl)}`}
                  title={v.title || 'Product video'}
                  loading="lazy"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              {v.title && <p className="p-4 font-semibold text-gray-900">{v.title}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
