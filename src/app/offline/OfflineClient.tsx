'use client';

import Link from 'next/link';
import { Icon } from '@/components/icons';
import { useT } from '@/lib/i18n/t';

const L = {
  title: { en: "You're offline", bn: 'ইন্টারনেট সংযোগ নেই' },
  body: {
    en: "This page hasn't been saved on this device yet. Pages you have opened before still work without a connection.",
    bn: 'এই পাতাটা এখনো এই ডিভাইসে সংরক্ষিত হয়নি। আগে খোলা পাতাগুলো সংযোগ ছাড়াও খুলবে।',
  },
  retry: { en: 'Try again', bn: 'আবার চেষ্টা করো' },
  home: { en: 'Home', bn: 'হোম' },
};

export function OfflineClient() {
  const t = useT();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center">
      <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-soft text-accent">
        <Icon name="wifiOff" size={30} />
      </span>
      <h1 className="display text-3xl">{t(L.title)}</h1>
      <p className="read-body mt-3 text-fg-2">{t(L.body)}</p>
      <div className="mt-6 flex gap-3">
        <button type="button" className="btn btn-primary inline-flex items-center gap-2" onClick={() => location.reload()}>
          <Icon name="refresh" size={16} />
          {t(L.retry)}
        </button>
        <Link href="/" className="btn btn-ghost inline-flex items-center gap-2">
          <Icon name="home" size={16} />
          {t(L.home)}
        </Link>
      </div>
    </div>
  );
}
