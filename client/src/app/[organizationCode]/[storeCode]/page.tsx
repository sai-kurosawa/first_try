'use client';

import { useEffect, useRef } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { useUtmParams } from '@/hooks/useUtmParams';
import { PublicStoreHeader } from '@/components/stores/PublicStoreHeader';
import { PublicStoreFooter } from '@/components/stores/PublicStoreFooter';
import { StoreTracking } from '@/components/stores/StoreTracking';
import { usePublicStore } from '@/hooks/usePublicStore';
import { useStoreCalendarData, PublicSession } from '@/hooks/useStoreCalendarData';
import { useCalendarNavigation, useCalendarScrollSync } from '@/hooks/useCalendarNavigation';
import { CourseSelector, CourseDetail, WeeklyCalendar } from '@/components/calendar';
import { resolveImageUrl } from '@/lib/image-utils';
import { RichTextContent } from '@/components/common/RichTextContent';

export default function StorePage({
  params,
}: {
  params: { organizationCode: string; storeCode: string };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  useUtmParams();

  // URLパラメータからcourseIdを取得
  const initialCourseId = searchParams.get('courseId') || undefined;
  const hasInitializedRef = useRef(false);

  // 店舗データ取得
  const {
    store,
    loading: storeLoading,
    error: storeError,
  } = usePublicStore(params.organizationCode, params.storeCode);

  // カレンダーナビゲーション（weekDaysを先に取得する必要があるため、先に呼び出す）
  const calendarNavigation = useCalendarNavigation();
  const { weekDays, isCurrentWeek, canGoToNextWeek, goToPreviousWeek, goToNextWeek, goToToday } =
    calendarNavigation;

  // カレンダーデータ取得
  const {
    courses,
    selectedCourseId,
    setSelectedCourseId,
    filteredSessions,
    loading: dataLoading,
    error: dataError,
    refetchSessions,
  } = useStoreCalendarData(
    params.organizationCode,
    params.storeCode,
    store?.id,
    initialCourseId,
    weekDays,
  );

  // スクロール同期
  const { calendarScrollRef, headerScrollRef, calendarCardRef, isHeaderSticky } =
    useCalendarScrollSync();

  // 週が変わるたびに予約枠データを再取得（useStoreCalendarData内で既に処理されているため削除）

  // ページタイトルを設定
  useEffect(() => {
    if (store?.siteName) {
      document.title = store.siteName;
    } else if (store?.name) {
      document.title = store.name;
    }
  }, [store?.siteName, store?.name]);

  // コースが変更された時にURLを更新
  useEffect(() => {
    // ローディング中はURLを更新しない（コースデータがまだ取得されていない可能性がある）
    if (dataLoading) {
      return;
    }

    // 現在のURLパラメータを取得
    const currentCourseId = searchParams.get('courseId');

    // 初回初期化処理
    if (!hasInitializedRef.current) {
      // selectedCourseIdが設定されているか、またはコースが空の場合に初期化完了とする
      if (selectedCourseId || courses.length === 0) {
        hasInitializedRef.current = true;
        // 初回ロード時にinitialCourseIdが設定されていて、selectedCourseIdが一致する場合は更新不要
        if (
          initialCourseId &&
          selectedCourseId === initialCourseId &&
          currentCourseId === initialCourseId
        ) {
          return;
        }
      } else {
        // selectedCourseIdがまだ空の場合は、コースデータがまだ取得されていない
        return;
      }
    }

    // selectedCourseIdが空の場合
    if (!selectedCourseId) {
      // URLからcourseIdを削除
      if (currentCourseId) {
        const params = new URLSearchParams(searchParams.toString());
        params.delete('courseId');
        const newUrl = params.toString() ? `${pathname}?${params.toString()}` : pathname;
        router.replace(newUrl, { scroll: false });
      }
      return;
    }

    // 現在のURLパラメータと異なる場合のみ更新
    if (currentCourseId !== selectedCourseId) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('courseId', selectedCourseId);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCourseId, dataLoading, pathname, router, courses.length, initialCourseId]);

  const loading = storeLoading || dataLoading;
  const error = storeError || dataError;

  // 予約枠クリックハンドラ
  const handleSessionClick = (session: PublicSession) => {
    router.push(`/${params.organizationCode}/${params.storeCode}/book/${session.id}`);
  };

  // 選択されたコース
  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="min-h-screen bg-white p-8">
        <div className="container mx-auto max-w-2xl">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
            <h2 className="font-bold mb-2">エラーが発生しました</h2>
            <p className="text-sm">{error || '店舗が見つかりませんでした'}</p>
            <div className="mt-4 text-xs text-gray-600">
              <p>確認事項:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>URLが正しいか確認してください（例: /org1/store1）</li>
                <li>サーバーが正常に動作しているか確認してください</li>
                <li>ブラウザのコンソールで詳細なエラーを確認してください</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <StoreTracking store={store} />
      <PublicStoreHeader store={store} />

      <div className="container mx-auto py-8 px-4 max-w-[50rem]">
        {/* パンくず */}
        <nav className="mb-4">
          <Link
            href={`/${params.organizationCode}/${params.storeCode}/courses`}
            className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            メニュー一覧
          </Link>
        </nav>

        {/* バナー画像、説明文 */}
        <StoreBanner store={store} />

        {/* メニュー選択 */}
        <CourseSelector
          courses={courses}
          selectedCourseId={selectedCourseId}
          onSelectCourse={setSelectedCourseId}
          mainColor={store?.mainColor}
        />

        {/* 選択されたメニューの詳細情報 */}
        <CourseDetail course={selectedCourse} />

        {/* 週間カレンダー */}
        <WeeklyCalendar
          weekDays={weekDays}
          isCurrentWeek={isCurrentWeek}
          canGoToNextWeek={canGoToNextWeek}
          goToPreviousWeek={goToPreviousWeek}
          goToNextWeek={goToNextWeek}
          goToToday={goToToday}
          filteredSessions={filteredSessions}
          onSessionClick={handleSessionClick}
          storeStartTime={store.startTime}
          storeEndTime={store.endTime}
          calendarScrollRef={calendarScrollRef}
          headerScrollRef={headerScrollRef}
          calendarCardRef={calendarCardRef}
          isHeaderSticky={isHeaderSticky}
          courses={courses}
          selectedCourseId={selectedCourseId}
          onSelectCourse={setSelectedCourseId}
          organizationCode={params.organizationCode}
          storeCode={params.storeCode}
          storeMainColor={store?.mainColor}
          calendarSlotMinutes={store?.calendarSlotMinutes ?? 15}
        />
      </div>

      <PublicStoreFooter
        store={store}
        organizationCode={params.organizationCode}
        storeCode={params.storeCode}
      />
    </div>
  );
}

/**
 * 店舗バナー・説明文コンポーネント
 */
interface StoreBannerProps {
  store: {
    name: string;
    imageUrl?: string | null;
    description?: string | null;
  };
}

function StoreBanner({ store }: StoreBannerProps) {
  const storeWithExtras = store as { imageUrl?: string; description?: string };

  if (!storeWithExtras.imageUrl && !storeWithExtras.description) {
    return null;
  }

  return (
    <div className="mt-4 w-full space-y-3">
      {/* バナー画像 */}
      {storeWithExtras.imageUrl && (
        <div className="w-full overflow-hidden rounded-lg">
          <img
            src={resolveImageUrl(storeWithExtras.imageUrl)}
            alt={store.name}
            className="w-full h-auto object-cover"
          />
        </div>
      )}

      {/* 説明文（画像と同じ幅で表示） */}
      {storeWithExtras.description && (
        <div className="w-full max-w-full break-words text-sm text-gray-700">
          <RichTextContent content={storeWithExtras.description} />
        </div>
      )}
    </div>
  );
}
