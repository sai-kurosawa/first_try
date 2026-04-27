'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Edit, Trash2, ClipboardList, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { PageHeader } from '@/components/common/PageHeader'
import { PageContent } from '@/components/common/PageContent'
import { DeleteConfirmDialog } from '@/components/common/DeleteConfirmDialog'
import MasterPage from '@/components/layout/MasterPage'

interface Survey {
  id: string
  title: string
  description: string
  type: 'trial' | 'member' | 'course' | 'general'
  questionCount: number
  responseCount: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export default function SurveysPage() {
  const [surveys, setSurveys] = useState<Survey[]>([
    {
      id: '1',
      title: '体験レッスン後アンケート',
      description: '体験レッスンを受講された方への満足度調査',
      type: 'trial',
      questionCount: 8,
      responseCount: 142,
      isActive: true,
      createdAt: new Date('2025-01-05'),
      updatedAt: new Date('2025-01-05'),
    },
    {
      id: '2',
      title: '会員満足度調査',
      description: '定期的な会員様向けの満足度アンケート',
      type: 'member',
      questionCount: 12,
      responseCount: 89,
      isActive: true,
      createdAt: new Date('2025-01-10'),
      updatedAt: new Date('2025-02-01'),
    },
    {
      id: '3',
      title: 'コース改善アンケート',
      description: 'コース内容の改善に関するご意見募集',
      type: 'course',
      questionCount: 10,
      responseCount: 56,
      isActive: true,
      createdAt: new Date('2025-01-15'),
      updatedAt: new Date('2025-01-20'),
    },
    {
      id: '4',
      title: '施設・設備に関するアンケート',
      description: 'ジムの設備や清潔さに関する調査',
      type: 'general',
      questionCount: 6,
      responseCount: 34,
      isActive: false,
      createdAt: new Date('2024-12-01'),
      updatedAt: new Date('2024-12-01'),
    },
  ])

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [surveyToDelete, setSurveyToDelete] = useState<Survey | null>(null)

  const handleDelete = (survey: Survey) => {
    setSurveyToDelete(survey)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (surveyToDelete) {
      setSurveys(surveys.filter(s => s.id !== surveyToDelete.id))
      setDeleteDialogOpen(false)
      setSurveyToDelete(null)
    }
  }

  const handleToggleActive = (id: string) => {
    setSurveys(surveys.map(s => 
      s.id === id ? { ...s, isActive: !s.isActive } : s
    ))
  }

  const getTypeBadge = (type: Survey['type']) => {
    switch (type) {
      case 'trial':
        return <Badge className="bg-blue-100 text-blue-800">体験レッスン</Badge>
      case 'member':
        return <Badge className="bg-green-100 text-green-800">会員向け</Badge>
      case 'course':
        return <Badge className="bg-purple-100 text-purple-800">コース</Badge>
      case 'general':
        return <Badge className="bg-gray-100 text-gray-800">一般</Badge>
    }
  }

  return (
    <MasterPage>
      <PageContent>
        <PageHeader 
          title="アンケート管理"
          actionLabel="アンケート作成"
          actionHref="/surveys/new"
        />

        {/* アンケート一覧 */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {surveys.map((survey) => (
            <Card key={survey.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <ClipboardList className="h-5 w-5 text-blue-600 mr-2" />
                    {getTypeBadge(survey.type)}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleActive(survey.id)}
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      survey.isActive
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                    }`}
                  >
                    {survey.isActive ? '有効' : '無効'}
                  </Button>
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {survey.title}
                </h3>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {survey.description}
                </p>

                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <div className="flex items-center">
                    <ClipboardList className="h-4 w-4 mr-1" />
                    {survey.questionCount}問
                  </div>
                  <div className="flex items-center">
                    <BarChart3 className="h-4 w-4 mr-1" />
                    {survey.responseCount}回答
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link href={`/surveys/${survey.id}/results`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <BarChart3 className="h-3.5 w-3.5 mr-1" />
                      集計結果
                    </Button>
                  </Link>
                  <Link href={`/surveys/${survey.id}/edit`}>
                    <Button variant="outline" size="sm">
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(survey)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    最終更新: {survey.updatedAt.toLocaleDateString('ja-JP')}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 削除確認ダイアログ */}
        <DeleteConfirmDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          title="アンケートを削除"
          description={`本当に「${surveyToDelete?.title}」を削除しますか？回答データも全て削除されます。この操作は取り消せません。`}
          onConfirm={confirmDelete}
          confirmLabel="削除"
        />
      </PageContent>
    </MasterPage>
  )
}

