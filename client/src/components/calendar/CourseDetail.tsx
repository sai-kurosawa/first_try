'use client';

import { resolveImageUrl } from '@/lib/image-utils';
import { extractYouTubeVideoId, getYouTubeEmbedUrl } from '@/lib/youtube-utils';
import { PublicCourseInfo } from '@/hooks/useStoreCalendarData';
import { RichTextContent } from '@/components/common/RichTextContent';

interface CourseDetailProps {
  course: PublicCourseInfo | undefined;
}

/**
 * 選択されたコースの詳細情報表示コンポーネント
 */
export function CourseDetail({ course }: CourseDetailProps) {
  if (!course) {
    return null;
  }

  const videoId = course.videoUrl ? extractYouTubeVideoId(course.videoUrl) : null;

  const hasContent =
    course.imageUrl ||
    course.description ||
    videoId ||
    course.requirements ||
    course.itemsToBring ||
    course.notes;

  if (!hasContent) {
    return null;
  }

  return (
    <div className="mb-2 space-y-4">
      {/* メニュー画像 */}
      {course.imageUrl && (
        <div className="w-full">
          <img
            src={resolveImageUrl(course.imageUrl)}
            alt={course.name}
            className="w-full h-auto rounded-lg object-cover"
          />
        </div>
      )}

      {/* メニュー説明文 */}
      {course.description && (
        <div className="text-sm text-gray-700">
          <RichTextContent content={course.description} />
        </div>
      )}

      {/* 必要事項、持ち物、補足 */}
      {(course.requirements || course.itemsToBring || course.notes) && (
        <div className="space-y-3">
          {course.requirements && (
            <div className="bg-gray-50 border-l-4 border-gray-400 p-3 rounded-r-md">
              <div className="text-sm font-semibold text-gray-900 mb-2">必要事項</div>
              <div className="text-sm text-gray-800">
                <RichTextContent content={course.requirements} />
              </div>
            </div>
          )}
          {course.itemsToBring && (
            <div className="bg-gray-50 border-l-4 border-gray-400 p-3 rounded-r-md">
              <div className="text-sm font-semibold text-gray-900 mb-2">持ち物</div>
              <div className="text-sm text-gray-800">
                <RichTextContent content={course.itemsToBring} />
              </div>
            </div>
          )}
          {course.notes && (
            <div className="bg-gray-50 border-l-4 border-gray-400 p-3 rounded-r-md">
              <div className="text-sm font-semibold text-gray-900 mb-2">補足</div>
              <div className="text-sm text-gray-800">
                <RichTextContent content={course.notes} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* メニュー動画（YouTube埋め込み） */}
      {videoId && (
        <div className="w-full">
          <iframe
            src={getYouTubeEmbedUrl(videoId)}
            title={course.name}
            sandbox="allow-scripts allow-same-origin allow-presentation"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            className="w-full aspect-video rounded-lg"
          />
        </div>
      )}
    </div>
  );
}
