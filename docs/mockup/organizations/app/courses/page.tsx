'use client'

import { useState, useEffect } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { PageContent } from '@/components/common/PageContent'
import { SearchFilterArea } from '@/components/common/SearchFilterArea'
import { CourseTable } from '@/components/courses/CourseTable'
import { DeleteConfirmDialog } from '@/components/common/DeleteConfirmDialog'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DetailContainer } from '@/components/common/DetailContainer'
import { DetailSection } from '@/components/common/DetailSection'
import { DetailField } from '@/components/common/DetailField'
import { DetailGrid } from '@/components/common/DetailGrid'
import { DetailList, DetailListItem } from '@/components/common/DetailList'
import { Eye, EyeOff } from 'lucide-react'
import MasterPage from '@/components/layout/MasterPage'
import { getCourseData, deleteCourse, searchCourse, Course } from '@/lib/course-utils'

export default function CoursesPage() {
  const [courseData, setCourseData] = useState<Course[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [filteredData, setFilteredData] = useState<Course[]>([])
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)

  useEffect(() => {
    // クライアントサイドでのみ実行
    if (typeof window !== 'undefined') {
      // 古いデータをクリアして新しいモックデータを使用
      localStorage.removeItem('courseData')
      const data = getCourseData()
      setCourseData(data)
      setFilteredData(data)
    }
  }, [])

  useEffect(() => {
    let filtered = courseData

    // フリーテキスト検索
    if (searchTerm.trim()) {
      filtered = searchCourse(searchTerm)
    }

    // カテゴリフィルター
    if (categoryFilter) {
      filtered = filtered.filter(course => course.category === categoryFilter)
    }

    setFilteredData(filtered)
  }, [searchTerm, categoryFilter, courseData])

  const handleSearch = () => {
    // 検索はuseEffectで自動実行されるため、ここでは何もしない
  }

  const handleClearSearch = () => {
    setSearchTerm('')
    setCategoryFilter('')
  }

  const handleDelete = (course: Course) => {
    setCourseToDelete(course)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (courseToDelete) {
      const success = deleteCourse(courseToDelete.id)
      if (success) {
        const updatedData = getCourseData()
        setCourseData(updatedData)
        if (searchTerm.trim()) {
          const results = searchCourse(searchTerm)
          setFilteredData(results)
        } else {
          setFilteredData(updatedData)
        }
      }
    }
    setDeleteDialogOpen(false)
    setCourseToDelete(null)
  }

  const handleViewDetails = (course: Course) => {
    setSelectedCourse(course)
    setDetailDialogOpen(true)
  }

  const getStatusBadgeVariant = (status: string) => {
    return status === 'published' ? 'default' : 'secondary'
  }

  const getStatusText = (status: string) => {
    return status === 'published' ? '公開中' : '下書き'
  }

  const categories = ['ヨガ', 'ウェイトトレーニング', '有酸素運動', 'ピラティス', '格闘技系', 'ダンス', 'ストレッチ', '筋力トレーニング']

  return (
    <MasterPage>
      <PageContent>
        <PageHeader
          title="コース管理"
          actionLabel="コース追加"
          actionHref="/courses/new"
        />

        <SearchFilterArea
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          onClear={handleClearSearch}
          searchPlaceholder="コース名、説明で検索..."
          filterLabel="カテゴリでフィルター"
          filterName="category"
          filterValue={categoryFilter}
          onFilterChange={(e) => setCategoryFilter(e.target.value)}
          filterOptions={[
            { value: '', label: 'すべてのカテゴリ' },
            ...categories.map(category => ({ value: category, label: category }))
          ]}
        />

        <CourseTable
          courseList={filteredData}
          onDelete={handleDelete}
          onViewDetails={handleViewDetails}
          getStatusBadgeVariant={getStatusBadgeVariant}
          getStatusText={getStatusText}
        />
      </PageContent>

      {/* コース詳細ダイアログ */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>コース詳細</DialogTitle>
            <DialogDescription>
              コースコード: {selectedCourse?.code}
            </DialogDescription>
          </DialogHeader>
          
          {selectedCourse && (
            <DetailContainer>
              {/* 基本情報 */}
              <DetailSection title="基本情報">
                <DetailGrid cols={2}>
                  <DetailField label="コースコード">
                    {selectedCourse.code}
                  </DetailField>
                  <DetailField label="コース名">
                    {selectedCourse.name}
                  </DetailField>
                  <DetailField label="カテゴリ">
                    <Badge variant="outline">{selectedCourse.category}</Badge>
                  </DetailField>
                  <DetailField label="ステータス">
                    <Badge variant={getStatusBadgeVariant(selectedCourse.status)}>
                      {selectedCourse.status === 'published' ? (
                        <Eye className="h-3 w-3 mr-1" />
                      ) : (
                        <EyeOff className="h-3 w-3 mr-1" />
                      )}
                      {getStatusText(selectedCourse.status)}
                    </Badge>
                  </DetailField>
                </DetailGrid>
              </DetailSection>

              {/* 詳細情報 */}
              <DetailSection title="詳細情報">
                <DetailList>
                  <DetailListItem>
                    <DetailField label="説明">
                      {selectedCourse.description}
                    </DetailField>
                  </DetailListItem>
                  <DetailListItem>
                    <DetailField label="コース内容">
                      {selectedCourse.content}
                    </DetailField>
                  </DetailListItem>
                  <DetailListItem>
                    <DetailField label="持ち物">
                      {selectedCourse.items}
                    </DetailField>
                  </DetailListItem>
                  <DetailListItem>
                    <DetailField label="注意事項">
                      {selectedCourse.notes}
                    </DetailField>
                  </DetailListItem>
                </DetailList>
              </DetailSection>

              {/* 料金・定員情報 */}
              <DetailSection title="料金・定員情報">
                <DetailGrid cols={3}>
                  <DetailField label="定員">
                    {selectedCourse.capacity}名
                  </DetailField>
                  <DetailField label="料金">
                    ¥{selectedCourse.price.toLocaleString()}
                  </DetailField>
                  <DetailField label="所要時間">
                    {selectedCourse.duration}分
                  </DetailField>
                </DetailGrid>
              </DetailSection>
            </DetailContainer>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
              閉じる
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="コースを削除しますか？"
        description={courseToDelete ? `${courseToDelete.name} を削除します。この操作は取り消せません。` : ''}
        onConfirm={confirmDelete}
      />
    </MasterPage>
  )
}
