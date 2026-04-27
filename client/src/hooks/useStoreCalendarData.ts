import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  generalControllerGetSessions,
  generalControllerGetCourses,
} from '@/api/generated/general/general';
import { PublicSessionResponseDto } from '@/api/model';

/**
 * 公開予約枠の型定義
 */
export type PublicSession = PublicSessionResponseDto & {
  courseName: string;
  storeName: string;
};

/**
 * コース情報の型定義
 */
export interface PublicCourseInfo {
  id: string;
  name: string;
  categoryId?: string;
  categoryName?: string;
  description?: string;
  imageUrl?: string;
  videoUrl?: string;
  requirements?: string;
  itemsToBring?: string;
  notes?: string;
}

/**
 * カテゴリー情報の型定義
 */
export interface CategoryInfo {
  id: string;
  name: string;
}

interface UseStoreCalendarDataResult {
  sessions: PublicSession[];
  courses: PublicCourseInfo[];
  categories: CategoryInfo[];
  selectedCourseId: string;
  setSelectedCourseId: (id: string) => void;
  filteredSessions: PublicSession[];
  loading: boolean;
  error: string | null;
  refetchSessions: () => Promise<void>;
}

/**
 * 予約枠データを正規化する
 */
const normalizeSession = (s: PublicSessionResponseDto): PublicSession => ({
  ...s,
  courseName: s.courseName || '',
  storeName: s.storeName || '',
});

/**
 * 予約枠取得用のパラメータを構築する
 */
const buildSessionParams = (
  courseId: string | undefined,
  weekDays: Date[] | undefined,
): { startTimeFrom?: string; startTimeTo?: string; courseId?: string } => {
  const params: { startTimeFrom?: string; startTimeTo?: string; courseId?: string } = {};

  if (weekDays && weekDays.length > 0) {
    const startTime = new Date(weekDays[0]);
    startTime.setHours(0, 0, 0, 0);
    const endTime = new Date(weekDays[weekDays.length - 1]);
    endTime.setHours(23, 59, 59, 999);
    params.startTimeFrom = startTime.toISOString();
    params.startTimeTo = endTime.toISOString();
  }

  if (courseId) {
    params.courseId = courseId;
  }

  return params;
};

/**
 * コースデータをPublicCourseInfo形式に変換する
 */
const mapToCourseInfo = (c: unknown): PublicCourseInfo => {
  const course = c as Record<string, unknown>;
  return {
    id: course.id as string,
    name: course.name as string,
    categoryId: course.categoryId as string | undefined,
    categoryName: course.categoryName as string | undefined,
    description: course.description as string | undefined,
    imageUrl: course.imageUrl as string | undefined,
    videoUrl: course.videoUrl as string | undefined,
    requirements: course.requirements as string | undefined,
    itemsToBring: course.itemsToBring as string | undefined,
    notes: course.notes as string | undefined,
  };
};

/**
 * コースからカテゴリーを抽出する（重複を除去）
 */
const extractCategories = (courses: PublicCourseInfo[]): CategoryInfo[] => {
  const uniqueCategories = new Map<string, CategoryInfo>();
  courses.forEach((course) => {
    if (course.categoryId && course.categoryName && !uniqueCategories.has(course.categoryId)) {
      uniqueCategories.set(course.categoryId, {
        id: course.categoryId,
        name: course.categoryName,
      });
    }
  });
  return Array.from(uniqueCategories.values());
};

/**
 * 選択するコースIDを決定する
 */
const determineSelectedCourseId = (
  courses: PublicCourseInfo[],
  initialCourseId?: string,
): string => {
  if (courses.length === 0) return '';

  // initialCourseIdが指定されていて、そのコースが存在する場合はそれを選択
  if (initialCourseId && courses.some((c) => c.id === initialCourseId)) {
    return initialCourseId;
  }

  // デフォルトで最初のコースを選択
  return courses[0].id;
};

/**
 * エラーメッセージを抽出する
 */
const extractErrorMessage = (err: unknown): string => {
  const errorObj = err as { response?: { data?: { message?: string } }; message?: string };
  return errorObj?.response?.data?.message || errorObj?.message || '不明なエラー';
};

/**
 * 店舗カレンダー用のデータ取得フック
 * @param organizationCode 組織コード
 * @param storeCode 店舗コード
 * @param storeId 店舗ID（オプション）
 * @param initialCourseId 初期選択するコースID（オプション）
 * @param weekDays 週の日付配列（オプション、指定された場合はその範囲の予約枠のみ取得）
 */
export function useStoreCalendarData(
  organizationCode: string,
  storeCode: string,
  storeId?: string,
  initialCourseId?: string,
  weekDays?: Date[],
): UseStoreCalendarDataResult {
  const [sessions, setSessions] = useState<PublicSession[]>([]);
  const [courses, setCourses] = useState<PublicCourseInfo[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isInitialLoadRef = useRef(true);

  // 予約枠取得関数（呼び出し前にstoreIdのチェックが必要）
  const fetchSessions = useCallback(
    async (courseId: string) => {
      try {
        const params = buildSessionParams(courseId, weekDays);
        const sessionsData = await generalControllerGetSessions(
          organizationCode,
          storeCode,
          params,
        );
        setSessions(sessionsData.map(normalizeSession));
      } catch (err) {
        console.error('予約枠データ取得エラー:', err);
      }
    },
    [organizationCode, storeCode, weekDays],
  );

  // 初回データ取得（コース情報）
  useEffect(() => {
    const fetchCoursesData = async () => {
      try {
        const coursesData = await generalControllerGetCourses(organizationCode, storeCode);
        const coursesWithCategory = coursesData.map(mapToCourseInfo);

        setCourses(coursesWithCategory);
        setCategories(extractCategories(coursesWithCategory));

        // コースを選択状態にする
        const newSelectedCourseId = determineSelectedCourseId(coursesWithCategory, initialCourseId);
        setSelectedCourseId(newSelectedCourseId);
      } catch (err: unknown) {
        setError(`データの取得に失敗しました: ${extractErrorMessage(err)}`);
      } finally {
        setLoading(false);
        isInitialLoadRef.current = false;
      }
    };

    fetchCoursesData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organizationCode, storeCode, initialCourseId, storeId]);

  // 予約枠取得（コースID、storeId、週が変更されたときに実行）
  useEffect(() => {
    if (!selectedCourseId || !storeId) return;

    fetchSessions(selectedCourseId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCourseId, storeId, weekDays]);

  // 予約枠の再取得関数
  const refetchSessions = useCallback(async () => {
    if (!storeId) return;

    try {
      const params = buildSessionParams(selectedCourseId, weekDays);
      const sessionsData = await generalControllerGetSessions(organizationCode, storeCode, params);
      setSessions(sessionsData.map(normalizeSession));
    } catch (err) {
      console.error('予約枠データ取得エラー:', err);
    }
  }, [organizationCode, storeCode, storeId, weekDays, selectedCourseId]);

  // フィルタリングされた予約枠（メニューで絞り込み）
  const filteredSessions = useMemo(() => {
    if (!selectedCourseId) return [];
    return sessions.filter((s) => s.courseId === selectedCourseId);
  }, [sessions, selectedCourseId]);

  return {
    sessions,
    courses,
    categories,
    selectedCourseId,
    setSelectedCourseId,
    filteredSessions,
    loading,
    error,
    refetchSessions,
  };
}
