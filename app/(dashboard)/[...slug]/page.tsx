'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { SearchX } from 'lucide-react';

interface CatchAllProps {
  params: Promise<{ slug: string[] }>;
}

export default function NotFoundPage({ params }: CatchAllProps) {
  const { slug } = use(params);
  const routePath = '/' + slug.join('/');

  return (
    <div className="bg-card border border-border p-12 rounded-lg shadow-sm text-center animate-fade-in flex flex-col items-center gap-6 min-h-[400px] justify-center">
      <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500">
        <SearchX className="w-8 h-8" />
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-display font-extrabold text-foreground">404 — Page Not Found</h2>
        <p className="text-sm text-sidebar-foreground max-w-md mx-auto">
          The route{' '}
          <code className="font-mono text-xs bg-background px-2 py-0.5 rounded border border-border">
            {routePath}
          </code>{' '}
          does not have a registered page. If you believe this is an error, contact your system administrator.
        </p>
      </div>
      <Link
        href="/dashboard"
        className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
