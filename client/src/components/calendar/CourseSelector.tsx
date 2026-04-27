'use client';

import { cn } from '@/lib/utils';
import { PublicCourseInfo } from '@/hooks/useStoreCalendarData';

interface CourseSelectorProps {
  courses: PublicCourseInfo[];
  selectedCourseId: string;
  onSelectCourse: (courseId: string) => void;
  showLabel?: boolean;
  /** 'buttons'=ボタン, 'dropdown'=プルダウン。省略時はbuttons */
  variant?: 'buttons' | 'dropdown';
  /** 店舗のメインカラー（選択中ボタンの背景に使用。ヘッダーと同じ） */
  mainColor?: string | null;
}

/**
 * コース選択コンポーネント（ボタン or プルダウン）
 */
export function CourseSelector({
  courses,
  selectedCourseId,
  onSelectCourse,
  showLabel = true,
  variant = 'buttons',
  mainColor,
}: CourseSelectorProps) {
  const selectedBg = mainColor || '#000000';
  if (courses.length === 0) {
    return null;
  }

  return (
    <div className="mb-4">
      {showLabel && (
        <label
          htmlFor={variant === 'dropdown' ? 'course-select' : undefined}
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          メニューを選択してください
        </label>
      )}
      {variant === 'dropdown' ? (
        <select
          id="course-select"
          value={selectedCourseId}
          onChange={(e) => onSelectCourse(e.target.value)}
          className="w-full sm:max-w-[280px] py-2.5 px-4 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2012%2012%22%3E%3Cpath%20fill%3D%22%236b7280%22%20d%3D%22M6%208L1%203h10z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:12px] bg-[right_12px_center] bg-no-repeat pr-9"
        >
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.name}
            </option>
          ))}
        </select>
      ) : (
        <div className="flex flex-wrap gap-2">
          {courses.map((course) => (
            <button
              key={course.id}
              onClick={() => onSelectCourse(course.id)}
              className={cn(
                'min-w-[120px] py-2 px-4 rounded-full text-[15px] font-medium transition-all border text-center whitespace-nowrap overflow-hidden',
                selectedCourseId === course.id
                  ? 'text-white'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50',
              )}
              style={
                selectedCourseId === course.id
                  ? { backgroundColor: selectedBg, borderColor: selectedBg }
                  : undefined
              }
            >
              {course.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
