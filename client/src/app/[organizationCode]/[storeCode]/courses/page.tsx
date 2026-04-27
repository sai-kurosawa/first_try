'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useUtmParams } from '@/hooks/useUtmParams';
import { generalControllerGetCourses } from '@/api/generated/general/general';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Users, BadgeDollarSign } from 'lucide-react';
import { PublicStoreHeader } from '@/components/stores/PublicStoreHeader';
import { PublicStoreFooter } from '@/components/stores/PublicStoreFooter';
import { StoreTracking } from '@/components/stores/StoreTracking';
import { usePublicStore } from '@/hooks/usePublicStore';
import { PublicCourse } from '@/lib/public-store-types';
import { resolveImageUrl } from '@/lib/image-utils';
import { LoadingSpinner } from '@/components/public/LoadingSpinner';
import { ErrorDisplay } from '@/components/public/ErrorDisplay';
import { RichTextContent } from '@/components/common/RichTextContent';

export default function CoursesPage() {
  const router = useRouter();
  const params = useParams();
  const organizationCode = (params?.organizationCode as string) ?? '';
  const storeCode = (params?.storeCode as string) ?? '';

  useUtmParams();

  const {
    store,
    loading: storeLoading,
    error: storeError,
  } = usePublicStore(organizationCode, storeCode);

  const [courses, setCourses] = useState<PublicCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // page.tsx と同様に store 取得後にコース取得（store が無い状態で API を叩かない）
  useEffect(() => {
    if (!organizationCode || !storeCode) {
      setLoading(false);
      return;
    }
    if (!store) {
      setLoading(storeLoading);
      return;
    }
    const fetchCourses = async () => {
      try {
        const coursesData = await generalControllerGetCourses(organizationCode, storeCode);
        setCourses(coursesData);
      } catch {
        setError('メニュー情報の取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [store, organizationCode, storeCode, storeLoading]);

  // ページタイトルを設定
  useEffect(() => {
    const title = store?.siteName || store?.name;
    if (title) {
      document.title = `メニュー一覧 - ${title}`;
    }
  }, [store?.siteName, store?.name]);

  const handleReservationClick = (courseId: string) => {
    router.push(`/${organizationCode}/${storeCode}?courseId=${courseId}`);
  };

  const isLoading = storeLoading || loading;
  const displayError = storeError || error;

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (displayError) {
    return <ErrorDisplay error={displayError} />;
  }

  return (
    <div className="min-h-screen bg-white">
      <StoreTracking store={store} />
      <PublicStoreHeader store={store} />
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        {/* コース一覧用画像・コース一覧説明（店舗設定） */}
        {(store?.courseListImageUrl || store?.courseListDescription) && (
          <div className="mb-8 space-y-6">
            {store.courseListImageUrl && resolveImageUrl(store.courseListImageUrl) && (
              <div className="w-full overflow-hidden rounded-lg">
                <img
                  src={resolveImageUrl(store.courseListImageUrl)!}
                  alt=""
                  className="w-full h-auto object-cover"
                />
              </div>
            )}
            {store.courseListDescription && (
              <div className="w-full max-w-full break-words text-gray-600 text-sm md:text-base">
                <RichTextContent content={store.courseListDescription} />
              </div>
            )}
          </div>
        )}
        {courses.length === 0 ? (
          <p className="text-center text-gray-500">メニュー情報がありません。</p>
        ) : (
          <div className="space-y-4">
            {courses.map((course) => {
              const listImageUrl = resolveImageUrl(course.courseListImageUrl ?? undefined);
              return (
                <div
                  key={course.id}
                  className="flex flex-row gap-3 sm:gap-6 p-4 sm:p-5 rounded-lg border border-gray-200 bg-white"
                >
                  {/* 左: コース画像（スマホでは小さく） */}
                  {listImageUrl && (
                    <div className="shrink-0 w-20 h-20 sm:w-32 sm:h-32 aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <img src={listImageUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}

                  {/* 右: コース詳細 + ボタン */}
                  <div className="flex-1 min-w-0 flex flex-col">
                    <button
                      type="button"
                      onClick={() => handleReservationClick(course.id)}
                      className="text-left text-base sm:text-xl font-bold text-gray-900 mb-1 sm:mb-1.5 hover:text-gray-600 transition-colors"
                    >
                      {course.name}
                    </button>
                    <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
                      <Badge
                        variant="outline"
                        className="bg-white border-gray-200 flex items-center gap-1 font-normal text-gray-600 text-xs sm:text-sm"
                      >
                        <BadgeDollarSign className="h-3 w-3 shrink-0" />¥
                        {course.basePrice.toLocaleString()}
                      </Badge>
                      <Badge
                        variant="outline"
                        className="bg-white border-gray-200 flex items-center gap-1 font-normal text-gray-600 text-xs sm:text-sm"
                      >
                        <Clock className="h-3 w-3 shrink-0" />
                        {course.duration}分
                      </Badge>
                      <Badge
                        variant="outline"
                        className="bg-white border-gray-200 flex items-center gap-1 font-normal text-gray-600 text-xs sm:text-sm"
                      >
                        <Users className="h-3 w-3 shrink-0" />
                        定員{course.capacity}名
                      </Badge>
                    </div>
                    {course.courseListDescription && (
                      <div className="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-2 mb-2">
                        <RichTextContent content={course.courseListDescription} />
                      </div>
                    )}
                    <div className="mt-auto pt-2 flex justify-end">
                      <Button
                        className={`min-w-0 rounded-lg text-white text-sm sm:text-base transition-opacity ${
                          store?.mainColor ? 'hover:opacity-90' : 'bg-teal-600 hover:bg-teal-700'
                        }`}
                        style={store?.mainColor ? { backgroundColor: store.mainColor } : undefined}
                        onClick={() => handleReservationClick(course.id)}
                      >
                        予約する
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <PublicStoreFooter store={store} organizationCode={organizationCode} storeCode={storeCode} />
    </div>
  );
}
