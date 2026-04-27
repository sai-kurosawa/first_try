'use client'

import * as React from "react"
import Link from 'next/link'
import { Edit, Trash2, MoreVertical, Calendar, Users, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ListArea } from '@/components/common/ListArea'
import { Course } from '@/lib/course-utils'

export interface CourseTableProps {
  courseList: Course[]
  onDelete: (course: Course) => void
  onViewDetails: (course: Course) => void
  getStatusBadgeVariant: (status: string) => 'default' | 'secondary'
  getStatusText: (status: string) => string
}

export const CourseTable: React.FC<CourseTableProps> = ({
  courseList,
  onDelete,
  onViewDetails,
  getStatusBadgeVariant,
  getStatusText,
}) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <ListArea isEmpty={courseList.length === 0} emptyMessage="該当するコースが見つかりませんでした">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">コード</TableHead>
                <TableHead className="min-w-[250px]">コース名</TableHead>
                <TableHead className="w-[150px]">カテゴリ</TableHead>
                <TableHead className="w-[100px]">定員</TableHead>
                <TableHead className="w-[120px]">料金</TableHead>
                <TableHead className="w-[120px]">所要時間</TableHead>
                <TableHead className="w-[120px]">ステータス</TableHead>
                <TableHead className="w-[100px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courseList.map((course) => (
                <TableRow 
                  key={course.id}
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => onViewDetails(course)}
                >
                  <TableCell>
                    <div className="text-sm text-gray-900">
                      {course.code}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {course.name}
                      </div>
                      <div className="text-sm text-gray-500 max-w-xs truncate">
                        {course.description}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{course.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm text-gray-900">
                      <Users className="h-4 w-4 mr-1" />
                      {course.capacity}名
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-900">
                      ¥{course.price.toLocaleString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm text-gray-900">
                      <Calendar className="h-4 w-4 mr-1" />
                      {course.duration}分
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(course.status)}>
                      {course.status === 'published' ? (
                        <Eye className="h-3 w-3 mr-1" />
                      ) : (
                        <EyeOff className="h-3 w-3 mr-1" />
                      )}
                      {getStatusText(course.status)}
                    </Badge>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/courses/${course.id}/edit`}>
                            <Edit className="h-4 w-4 mr-2" />
                            編集
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => onDelete(course)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          削除
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </ListArea>
    </div>
  )
}

