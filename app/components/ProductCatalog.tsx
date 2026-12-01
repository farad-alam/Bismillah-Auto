'use client';

import React, { useState } from 'react';
import type { Category, Product } from '../lib/types';

interface Props {
  products: Product[];
  categories: Category[];
  phone: string;
}

export default function ProductCatalog({ products, categories, phone }: Props) {
  const [active, setActive] = useState('all');
  const usedCategories = categories.filter((c) => products.some((p) => p.categoryId === c.id));
  const shown = active === 'all' ? products : products.filter((p) => p.categoryId === active);

  const tab = (id: string, label: string) => (
    <button
      key={id}
      onClick={() => setActive(id)}
      className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
        active === id
          ? 'bg-[#0A7E7E] text-white shadow-md'
          : 'bg-slate-100 text-gray-700 hover:bg-slate-200'
      }`}
    >
      {label}
    </button>
  );

  return (
    <>
      {usedCategories.length > 1 && (
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {tab('all', 'All')}
          {usedCategories.map((c) => tab(c.id, c.name))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {shown.map((p) => (
          <div
            key={p.id}
            className="bg-slate-50 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
          >
            <div className="relative aspect-video overflow-hidden bg-slate-200">
              {p.images[0] && (
                <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
              )}
              {p.brand && (
                <div className="absolute top-3 left-3 bg-[#F97316] text-white text-xs font-semibold px-3 py-1 rounded-full">
                  {p.brand}
                </div>
              )}
            </div>
            <div className="p-6 flex flex-col flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{p.name}</h3>
              {p.description && <p className="text-gray-600 text-sm mb-4 flex-1">{p.description}</p>}
              {!p.description && <div className="flex-1" />}
              {(p.price > 0 || p.warranty) && (
                <div className="flex items-center justify-between mb-5 gap-2">
                  {p.price > 0 && (
                    <div>
                      <span className="text-2xl font-bold text-[#0A7E7E]">৳{p.price.toLocaleString()}</span>
                      {p.originalPrice > p.price && (
                        <span className="text-gray-400 text-sm line-through ml-2">
                          ৳{p.originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                  )}
                  {p.warranty && (
                    <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
                      {p.warranty}
                    </span>
                  )}
                </div>
              )}
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center justify-center w-full px-5 py-3 bg-[#0A7E7E] text-white font-semibold rounded-lg hover:bg-[#0A7E7E]/90 transition-all duration-300 text-sm"
              >
                Order Now
              </a>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
