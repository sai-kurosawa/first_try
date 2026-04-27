'use client';

import { PublicStore } from '@/lib/public-store-types';
import { resolveImageUrl } from '@/lib/image-utils';

interface PublicStoreHeaderProps {
  store: PublicStore | null;
}

export function PublicStoreHeader({ store }: PublicStoreHeaderProps) {
  if (!store) return null;

  const backgroundColor = store.mainColor || '#000000';

  const headerContent = (
    <>
      {store.logo && (
        <img
          src={resolveImageUrl(store.logo)}
          alt={`${store.name} ロゴ`}
          className="h-16 w-16 sm:h-20 sm:w-20 rounded-full object-cover flex-shrink-0"
          onError={(e) => {
            console.error('Failed to load logo:', store.logo);
            console.error('Resolved URL:', resolveImageUrl(store.logo));
          }}
          onLoad={() => {
            console.log('Logo loaded successfully:', resolveImageUrl(store.logo));
          }}
        />
      )}
      <h1 className="text-lg font-semibold text-white">{store.siteName || store.name}</h1>
    </>
  );

  return (
    <header className="w-full py-4" style={{ backgroundColor }}>
      <div className="container mx-auto md:mx-0 md:ml-0 px-4 max-w-[50rem]">
        {store.returnUrl ? (
          <a
            href={store.returnUrl}
            className="flex items-center gap-4"
            target="_blank"
            rel="noopener noreferrer"
          >
            {headerContent}
          </a>
        ) : (
          <div className="flex items-center gap-4">{headerContent}</div>
        )}
      </div>
    </header>
  );
}
