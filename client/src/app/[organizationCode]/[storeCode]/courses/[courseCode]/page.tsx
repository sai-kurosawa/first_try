'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUtmParams } from '@/hooks/useUtmParams';
import { generalControllerGetCourse } from '@/api/generated/general/general';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Users, CircleDollarSign, Info, FileText, ArrowLeft } from 'lucide-react';
import { PublicStoreHeader } from '@/components/stores/PublicStoreHeader';
import { PublicStoreFooter } from '@/components/stores/PublicStoreFooter';
import { StoreTracking } from '@/components/stores/StoreTracking';
import { usePublicStore } from '@/hooks/usePublicStore';
import { PublicCourse } from '@/lib/public-store-types';
import { LoadingSpinner } from '@/components/public/LoadingSpinner';
import { ErrorDisplay } from '@/components/public/ErrorDisplay';
import { RichTextContent } from '@/components/common/RichTextContent';

export default function CourseDetailPage({
  params,
}: {
  params: { organizationCode: string; storeCode: string; courseCode: string };
}) {
  const router = useRouter();
  useUtmParams(); // UTMパラメータをlocalStorageに保存
  const {
    store,
    loading: storeLoading,
    error: storeError,
  } = usePublicStore(params.organizationCode, params.storeCode);
  const [course, setCourse] = useState<PublicCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const courseData = await generalControllerGetCourse(
          params.organizationCode,
          params.storeCode,
          params.courseCode,
        );
        setCourse(courseData);
      } catch {
        setError('メニュー詳細の取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [params.organizationCode, params.storeCode, params.courseCode]);

  // ページタイトルを設定
  useEffect(() => {
    const storeTitle = store?.siteName || store?.name;
    if (storeTitle && course?.name) {
      document.title = `${course.name} - ${storeTitle}`;
    } else if (storeTitle) {
      document.title = storeTitle;
    }
  }, [store?.siteName, store?.name, course?.name]);

  const handleGoSchedule = () => {
    router.push(`/${params.organizationCode}/${params.storeCode}?courseId=${params.courseCode}`);
  };

  const isLoading = storeLoading || loading;
  const displayError = storeError || error;

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (displayError) {
    return <ErrorDisplay error={displayError} />;
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-white p-8">
        <div className="container mx-auto text-center text-gray-500">
          メニューが見つかりませんでした。
        </div>
      </div>
    );
  }

  const backUrl = `/${params.organizationCode}/${params.storeCode}/courses`;

  return (
    <div className="min-h-screen bg-white">
      <StoreTracking store={store} />
      <PublicStoreHeader store={store} />
      <div className="container mx-auto py-8 px-4 max-w-3xl">
        <div className="mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(backUrl)}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900 hover:bg-gray-50 border-gray-300"
          >
            <ArrowLeft className="h-4 w-4" />
            戻る
          </Button>
        </div>
        <Card className="shadow-none border-0 ring-1 ring-gray-200 bg-white">
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-4">
              <CardTitle className="text-2xl font-bold">{course.name}</CardTitle>
              <div className="flex flex-wrap gap-3">
                <Badge
                  variant="outline"
                  className="bg-white flex items-center gap-1.5 px-3 py-1 text-sm font-normal"
                >
                  <Clock className="h-4 w-4" />
                  {course.duration}分
                </Badge>
                <Badge
                  variant="outline"
                  className="bg-white flex items-center gap-1.5 px-3 py-1 text-sm font-normal"
                >
                  <Users className="h-4 w-4" />
                  定員{course.capacity}名
                </Badge>
                <Badge
                  variant="outline"
                  className="bg-white flex items-center gap-1.5 px-3 py-1 text-sm font-normal border-green-200 text-green-700 bg-green-50"
                >
                  <CircleDollarSign className="h-4 w-4" />¥{course.basePrice.toLocaleString()}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* 画像表示エリア (URLがある場合) */}
            {course.imageUrl && (
              <div className="rounded-lg overflow-hidden bg-gray-100 aspect-video flex items-center justify-center">
                {/* 実際の画像URLがあればimgタグを使用。ここではプレースホルダー的な表示 */}
                <img
                  src={course.imageUrl}
                  alt={course.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            )}

            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2 border-b pb-2">
                <FileText className="h-5 w-5 text-gray-500" />
                メニュー説明
              </h3>
              <div className="text-gray-700 leading-relaxed">
                <RichTextContent content={course.description} />
              </div>
            </div>

            {(course.requirements || course.itemsToBring || course.notes) && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2 border-b pb-2">
                  <Info className="h-5 w-5 text-gray-500" />
                  詳細情報
                </h3>
                <div className="grid gap-4">
                  {course.requirements && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <span className="font-medium text-gray-900 block mb-1">参加条件</span>
                      <span className="text-gray-700">
                        <RichTextContent content={course.requirements} />
                      </span>
                    </div>
                  )}
                  {course.itemsToBring && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <span className="font-medium text-gray-900 block mb-1">持ち物</span>
                      <span className="text-gray-700">
                        <RichTextContent content={course.itemsToBring} />
                      </span>
                    </div>
                  )}
                  {course.notes && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <span className="font-medium text-gray-900 block mb-1">注意事項</span>
                      <span className="text-gray-700">
                        <RichTextContent content={course.notes} />
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="pt-2">
              <Button
                className="w-full bg-black text-white hover:bg-gray-800"
                onClick={handleGoSchedule}
              >
                このメニューのスケジュールを確認する
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <PublicStoreFooter
        store={store}
        organizationCode={params.organizationCode}
        storeCode={params.storeCode}
      />
    </div>
  );
}
