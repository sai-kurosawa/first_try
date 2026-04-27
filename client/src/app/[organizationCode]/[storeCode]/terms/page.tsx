'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { PublicStoreHeader } from '@/components/stores/PublicStoreHeader';
import { PublicStoreFooter } from '@/components/stores/PublicStoreFooter';
import { StoreTracking } from '@/components/stores/StoreTracking';
import { usePublicStore } from '@/hooks/usePublicStore';
import { LoadingSpinner } from '@/components/public/LoadingSpinner';
import { ErrorDisplay } from '@/components/public/ErrorDisplay';
import { TERMS_OF_SERVICE_SECTIONS } from '@/constants/legal-contents';

export default function TermsPage() {
  const params = useParams();
  const organizationCode = (params?.organizationCode as string) ?? '';
  const storeCode = (params?.storeCode as string) ?? '';

  const { store, loading, error } = usePublicStore(organizationCode, storeCode);

  useEffect(() => {
    const title = store?.siteName || store?.name;
    if (title) {
      document.title = `利用規約 - ${title}`;
    }
  }, [store?.siteName, store?.name]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorDisplay error={error} />;
  }

  return (
    <div className="min-h-screen bg-white">
      <StoreTracking store={store} />
      <PublicStoreHeader store={store} />
      <div className="container mx-auto py-8 px-4 max-w-3xl">
        <h1 className="text-2xl font-bold mb-6">利用規約</h1>
        <div className="prose prose-sm max-w-none text-gray-700 space-y-6">
          {TERMS_OF_SERVICE_SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="text-lg font-semibold mb-2">{section.title}</h2>
              <p>{section.body}</p>
              {section.items && (
                <ul className="list-disc list-inside mt-2 space-y-1">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
      <PublicStoreFooter store={store} organizationCode={organizationCode} storeCode={storeCode} />
    </div>
  );
}
