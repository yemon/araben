'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { recordVisit } from '@/lib/progress';

/** Notes every page opened, for the home page's journey (lib/progress.ts). */
export function ProgressTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname && !pathname.startsWith('/admin')) recordVisit(pathname);
  }, [pathname]);
  return null;
}
