"use client";

import React from "react";

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-md border border-gray-100 flex flex-col h-full animate-pulse">
      <div className="h-56 sm:h-64 w-full bg-gray-200" />
      <div className="p-5 flex flex-col flex-grow justify-between gap-4">
        <div>
          <div className="flex justify-between items-center mb-3">
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-4 bg-gray-200 rounded w-1/5" />
          </div>
          <div className="h-6 bg-gray-200 rounded w-3/4 mb-3" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
        <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
          <div className="h-6 bg-gray-200 rounded w-1/3" />
          <div className="h-9 bg-gray-200 rounded-full w-28" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
