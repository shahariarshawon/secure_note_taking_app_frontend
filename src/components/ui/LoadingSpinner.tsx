'use client';

import React from 'react';

export function LoadingSpinner({
  size = 'md',
  message,
}: {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
}) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-7 h-7 border-3',
    lg: 'w-10 h-10 border-4',
  }[size];

  return (
    <div className="flex flex-col items-center justify-center p-8 gap-3">
      <div
        className={`${sizeClasses} border-slate-200 border-t-blue-600 rounded-full animate-spin`}
      />
      {message && <p className="text-sm text-slate-500 font-medium">{message}</p>}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 animate-pulse space-y-3">
      <div className="h-5 bg-slate-200 rounded-md w-3/4"></div>
      <div className="h-4 bg-slate-100 rounded-md w-full"></div>
      <div className="h-4 bg-slate-100 rounded-md w-2/3"></div>
      <div className="pt-2 flex justify-between">
        <div className="h-3 bg-slate-200 rounded-md w-1/4"></div>
        <div className="h-3 bg-slate-200 rounded-md w-1/5"></div>
      </div>
    </div>
  );
}
