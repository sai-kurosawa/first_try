'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUtmParams } from '@/hooks/useUtmParams';
import {
  generalStoresControllerGetStores,
  generalOrganizationControllerGetOrganization,
} from '@/api/generated/general/general';
import { MapPin, Phone, ChevronRight } from 'lucide-react';

interface PublicStore {
  id: string;
  code: string;
  name: string;
  postalCode?: string;
  prefecture?: string;
  address?: string;
  phone?: string;
}

export default function StoresPage({ params }: { params: { organizationCode: string } }) {
  useUtmParams();
  const [organizationName, setOrganizationName] = useState('');
  const [stores, setStores] = useState<PublicStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [orgData, storesData] = await Promise.all([
          generalOrganizationControllerGetOrganization(params.organizationCode),
          generalStoresControllerGetStores(params.organizationCode),
        ]);
        setOrganizationName(orgData.name);
        setStores(storesData);
      } catch {
        setError('店舗情報の取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params.organizationCode]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white p-8">
        <div className="mx-auto max-w-2xl">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-2xl py-8 px-4">
        <h1 className="text-2xl font-bold mb-6">{organizationName} 店舗一覧</h1>

        {stores.length === 0 ? (
          <p className="text-center text-gray-500 py-12">店舗情報がありません</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {stores.map((store) => (
              <li key={store.id}>
                <Link
                  href={`/${params.organizationCode}/${store.code}/courses`}
                  className="flex items-center justify-between gap-4 py-4 hover:bg-gray-50 -mx-4 px-4 rounded transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-gray-900">{store.name}</p>
                    {(store.prefecture || store.address) && (
                      <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {store.prefecture}
                          {store.address}
                        </span>
                      </p>
                    )}
                    {store.phone && (
                      <p className="mt-0.5 flex items-center gap-1 text-sm text-gray-500">
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                        <span>{store.phone}</span>
                      </p>
                    )}
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
