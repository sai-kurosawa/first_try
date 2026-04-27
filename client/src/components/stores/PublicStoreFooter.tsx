'use client';

import Link from 'next/link';
import { PublicStore } from '@/lib/public-store-types';

interface PublicStoreFooterProps {
  store?: PublicStore | null;
  organizationCode?: string;
  storeCode?: string;
}

export function PublicStoreFooter({ store, organizationCode, storeCode }: PublicStoreFooterProps) {
  const backgroundColor = store?.mainColor || '#000000';

  const fullAddress = [
    store?.postalCode ? `〒${store.postalCode}` : null,
    store?.prefecture,
    store?.address,
  ]
    .filter(Boolean)
    .join(' ');

  const showLinks = organizationCode && storeCode;

  return (
    <footer className="mt-12 py-8 w-full" style={{ backgroundColor }}>
      <div className="container mx-auto px-4 max-w-[50rem]">
        <div className="text-center text-sm text-white space-y-1">
          <p className="font-medium">{store?.name || 'First Try'}</p>
          {fullAddress && <p>{fullAddress}</p>}
          {store?.phone && (
            <p>
              TEL:{' '}
              <a
                href={`tel:${store.phone.replace(/[-\s]/g, '')}`}
                className="underline hover:text-white/80"
              >
                {store.phone}
              </a>
            </p>
          )}
          {showLinks && (
            <div className="pt-2 flex justify-center gap-4 text-white/70">
              <Link
                href={`/${organizationCode}/${storeCode}/terms`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline"
              >
                利用規約
              </Link>
              <Link
                href={`/${organizationCode}/${storeCode}/privacy`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline"
              >
                プライバシーポリシー
              </Link>
              {store?.contactUrl && (
                <a
                  href={store.contactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline"
                >
                  お問い合わせ
                </a>
              )}
            </div>
          )}
          <p className="pt-2 text-white/70">
            &copy; {new Date().getFullYear()} {store?.name || 'First Try'}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
