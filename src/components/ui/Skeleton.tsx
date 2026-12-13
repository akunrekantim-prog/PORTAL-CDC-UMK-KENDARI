/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Primitif skeleton loading — dipakai di halaman publik saat data awal
 * (boot pertama) belum selesai di-fetch, menggantikan layar kosong/empty-state.
 */

import React from 'react';

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-slate-200/80 rounded-lg ${className}`} />;
}

/** Skeleton untuk kartu lowongan/karir (grid beranda, 1 kartu). */
export function JobCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs flex flex-col h-full">
      <Skeleton className="w-full h-48 sm:h-52 rounded-none" />
      <div className="p-4 space-y-3 flex-1">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

/** Grid beberapa JobCardSkeleton sekaligus. */
export function JobCardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <JobCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Skeleton untuk kartu berita (grid 2 kolom beranda, 1 kartu). */
export function NewsCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
      <Skeleton className="w-full aspect-[16/9] rounded-none" />
      <div className="p-5 space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/3 mt-4" />
      </div>
    </div>
  );
}

export function NewsCardSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <NewsCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Skeleton untuk satu baris item list sidebar (mis. "Info Terkini Loker"/"Popular Info"). */
export function SidebarItemSkeleton() {
  return (
    <div className="w-full flex items-start gap-3 p-3 sm:p-3.5">
      <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
      <div className="min-w-0 flex-1 space-y-2 pt-0.5">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

export function SidebarListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-1">
      {Array.from({ length: count }).map((_, i) => (
        <SidebarItemSkeleton key={i} />
      ))}
    </div>
  );
}

/** Skeleton untuk hero slider (mempertahankan aspect-ratio biar tidak ada layout shift). */
export function HeroSkeleton() {
  return (
    <div className="relative w-full overflow-hidden bg-slate-900">
      <Skeleton className="w-full aspect-[1060/408] min-h-[220px] sm:min-h-[320px] md:min-h-[400px] rounded-none bg-slate-800/60" />
    </div>
  );
}
