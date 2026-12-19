import type { Metadata } from 'next';
import { OfflineClient } from './OfflineClient';

// What the service worker (public/sw.js) shows for a page that was never
// opened while online.
export const metadata: Metadata = {
  title: 'Offline',
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return <OfflineClient />;
}
