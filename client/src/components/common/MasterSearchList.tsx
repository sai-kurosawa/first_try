'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Plus,
  LucideIcon,
  Edit,
  ClipboardList,
  Folder,
  BookOpen,
  Calendar,
  Mail,
  Users,
  Store,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/common/Pagination';
import { Checkbox } from '@/components/ui/checkbox';
import { DeleteConfirmDialog } from '@/components/common/DeleteConfirmDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { DetailContainer } from '@/components/common/DetailContainer';
import { DetailSection } from '@/components/common/DetailSection';
import { DetailField } from '@/components/common/DetailField';
import { DetailFieldWithIcon } from '@/components/common/DetailFieldWithIcon';
import { DetailGrid } from '@/components/common/DetailGrid';
import { DetailList } from '@/components/common/DetailList';
import { extractErrorMessage } from '@/lib/error-utils';

export interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  render?: (item: T) => React.ReactNode;
  sortKey?: string;
  className?: string;
  // CSVエクスポート用
  csvHeader?: string;
  csvValue?: (item: T) => string | number;
}

export interface DetailFieldConfig<T> {
  label?: string;
  accessorKey?: keyof T;
  render?: (item: T) => React.ReactNode;
  list?: boolean; // リスト形式で表示する場合
}

export interface DetailSectionConfig<T> {
  title: string;
  fields?: DetailFieldConfig<T>[];
  cols?: 1 | 2 | 3;
  icon?: LucideIcon;
  // カスタムレンダリング用
  render?: (item: T) => React.ReactNode;
}

// resourceNameからアイコンを取得する関数
const getIconByResourceName = (resourceName?: string): LucideIcon | undefined => {
  if (!resourceName) return undefined;
  const iconMap: Record<string, LucideIcon> = {
    reservations: ClipboardList,
    categories: Folder,
    courses: BookOpen,
    schedules: Calendar,
    sessions: ClipboardList,
    'email-templates': Mail,
    employees: Users,
    stores: Store,
  };
  return iconMap[resourceName];
};

interface MasterSearchListProps<T> {
  title?: string;
  description?: string;
  // リソースの日本語名 (例: "店舗", "カテゴリ")
  // 指定すると、descriptionやcreateButtonLabelのデフォルト値生成に使用されます
  itemName?: string;
  data: T[];
  columns: Column<T>[];
  isLoading: boolean;
  error?: Error | null;
  onDelete?: (item: T) => Promise<void>;
  // 自動生成されるため、オプション化
  createUrl?: string;
  createButtonLabel?: string;
  searchPlaceholder?: string;
  // idFieldはデフォルトで 'id' とする
  idField?: keyof T;
  itemsPerPage?: number;
  searchFilter?: (item: T, query: string) => boolean;
  actionRenderer?: (item: T, actions?: { requestDelete: (item: T) => void }) => React.ReactNode;
  editUrl?: (item: T) => string;
  itemNameColumn?: keyof T;
  createButtonIcon?: React.ComponentType<{ className?: string }>;
  // 詳細表示用の設定
  detailSections?: DetailSectionConfig<T>[];
  // 自動ルーティング・操作カラム生成用 (必須)
  resourceName?: string;
  enableEdit?: boolean;
  enableDelete?: boolean; // 一覧画面では削除は不要のため、デフォルトでfalse
  onRowClick?: (item: T) => void;
  // サーバーサイド制御用
  isServerSide?: boolean;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  currentPage?: number;
  onSortChange?: (sortKey: string, sortOrder: 'asc' | 'desc') => void;
  onSearchChange?: (query: string) => void;
  hideSearch?: boolean;
  customSearchBar?: React.ReactNode;
}

export function MasterSearchList<T extends Record<string, any>>({
  title,
  description,
  itemName,
  data = [],
  columns,
  isLoading,
  error,
  onDelete,
  createUrl,
  createButtonLabel,
  searchPlaceholder = '検索...',
  idField = 'id' as keyof T,
  itemsPerPage = 20,
  searchFilter,
  actionRenderer,
  editUrl,
  itemNameColumn = 'name' as keyof T,
  createButtonIcon: CreateButtonIcon = Plus,
  detailSections,
  resourceName,
  enableEdit = true,
  enableDelete = false, // 一覧画面では削除は不要
  onRowClick,
  isServerSide = false,
  totalItems: externalTotalItems,
  onPageChange: externalOnPageChange,
  currentPage: externalCurrentPage,
  onSortChange,
  onSearchChange,
  hideSearch = false,
  customSearchBar,
}: MasterSearchListProps<T>) {
  const router = useRouter();
  const params = useParams();
  const organizationCode = params.organizationCode as string;

  // ベースパスを自動生成 (例: /demo-org/admin)
  const computedBasePath = `/${organizationCode}/manage`;

  // createUrlの自動生成
  // createUrlが明示的にundefinedでない場合（空文字列を含む）はその値を使用
  // undefinedの場合はresourceNameから自動生成
  const computedCreateUrl =
    createUrl !== undefined
      ? createUrl
      : resourceName
        ? `${computedBasePath}/${resourceName}/new`
        : '';

  // titleのデフォルト値生成
  const computedTitle = title || (itemName ? `${itemName}一覧` : '');

  // descriptionのデフォルト値生成
  const computedDescription =
    description || (itemName ? `${itemName}の登録、編集を行います。` : '');

  // createButtonLabelのデフォルト値生成
  const computedCreateButtonLabel =
    createButtonLabel || (itemName ? `${itemName}追加` : '新規作成');

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPageInternal, setCurrentPageInternal] = useState(1);
  const [sortKeyInternal, setSortKeyInternal] = useState<string>('createdAt');
  const [sortOrderInternal, setSortOrderInternal] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // サーバーサイド制御と同期、または内部ステートを使用
  const currentPage = isServerSide ? externalCurrentPage || 1 : currentPageInternal;
  const setCurrentPage = isServerSide ? externalOnPageChange || (() => {}) : setCurrentPageInternal;
  const sortKey = isServerSide ? sortKeyInternal : sortKeyInternal;
  const sortOrder = isServerSide ? sortOrderInternal : sortOrderInternal;

  // 削除関連の状態
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<T | null>(null);

  // 詳細表示関連の状態
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<T | null>(null);

  // デフォルトの検索フィルター
  const defaultSearchFilter = (item: T, query: string) => {
    if (!query) return true;
    const queryLower = query.toLowerCase();
    return Object.values(item).some((val) => String(val).toLowerCase().includes(queryLower));
  };

  const filterFn = searchFilter || defaultSearchFilter;

  // 検索フィルタリング
  const filteredData = useMemo(() => {
    if (isServerSide) return data;
    return data.filter((item) => filterFn(item, searchQuery));
  }, [data, searchQuery, filterFn, isServerSide]);

  // 並び替え
  const sortedData = useMemo(() => {
    if (isServerSide) return filteredData;
    const sorted = [...filteredData].sort((a, b) => {
      const key = sortKeyInternal as keyof T;
      const aValue = a[key];
      const bValue = b[key];

      let aComp: any = aValue;
      let bComp: any = bValue;

      if (
        typeof aValue === 'string' &&
        !isNaN(Date.parse(aValue)) &&
        (key as string).toLowerCase().includes('at')
      ) {
        aComp = new Date(aValue).getTime();
      }
      if (
        typeof bValue === 'string' &&
        !isNaN(Date.parse(bValue)) &&
        (key as string).toLowerCase().includes('at')
      ) {
        bComp = new Date(bValue).getTime();
      }

      if (typeof aComp === 'string') aComp = aComp.toLowerCase();
      if (typeof bComp === 'string') bComp = bComp.toLowerCase();

      if (aComp < bComp) return sortOrderInternal === 'asc' ? -1 : 1;
      if (aComp > bComp) return sortOrderInternal === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [filteredData, sortKeyInternal, sortOrderInternal, isServerSide]);

  // ページネーション計算
  const currentTotalItems = isServerSide ? externalTotalItems || 0 : sortedData.length;
  const totalPages = Math.ceil(currentTotalItems / itemsPerPage);
  const paginatedData = useMemo(() => {
    if (isServerSide) return sortedData;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return sortedData.slice(startIndex, endIndex);
  }, [isServerSide, sortedData, currentPage, itemsPerPage]);

  // 検索クエリが変更されたら1ページ目に戻す
  useEffect(() => {
    if (onSearchChange) {
      onSearchChange(searchQuery);
    }
    // サーバーサイドでない場合のみ内部ページをリセット
    // サーバーサイドの場合は親コンポーネントが制御する
    if (!isServerSide) {
      setCurrentPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setCurrentPage is a stable reference
  }, [searchQuery, isServerSide, onSearchChange]);

  // データが変更されたら存在しないIDを選択解除
  useEffect(() => {
    const currentIds = new Set(data.map((d) => String(d[idField])));
    setSelectedIds((prev) => {
      const next = new Set<string>();
      prev.forEach((id) => {
        if (currentIds.has(id)) next.add(id);
      });
      return next.size === prev.size ? prev : next;
    });
  }, [data, idField]);

  const handleSort = (key: string) => {
    if (isServerSide) {
      if (onSortChange) {
        const newOrder = sortKeyInternal === key && sortOrderInternal === 'asc' ? 'desc' : 'asc';
        setSortKeyInternal(key);
        setSortOrderInternal(newOrder);
        onSortChange(key, newOrder);
      }
      return;
    }

    if (sortKeyInternal === key) {
      setSortOrderInternal(sortOrderInternal === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKeyInternal(key);
      setSortOrderInternal('asc');
    }
    setCurrentPage(1);
  };

  const getSortIcon = (key: string) => {
    if (sortKeyInternal !== key) {
      return <ArrowUpDown className="h-4 w-4 ml-1" />;
    }
    return sortOrderInternal === 'asc' ? (
      <ArrowUp className="h-4 w-4 ml-1" />
    ) : (
      <ArrowDown className="h-4 w-4 ml-1" />
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(sortedData.map((item) => String(item[idField]))));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedIds);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedIds(newSelected);
  };

  // 外部から呼び出せるように公開するハンドラ (actionRenderer内で使用可能)
  const requestDelete = (item: T) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  // onDeleteが渡されている場合のみ実行される
  const confirmDelete = async () => {
    if (itemToDelete && onDelete) {
      try {
        await onDelete(itemToDelete);
        const id = String(itemToDelete[idField]);
        const newSelected = new Set(selectedIds);
        newSelected.delete(id);
        setSelectedIds(newSelected);
        toast.success('削除しました');
      } catch (error) {
        const errorMessage = extractErrorMessage(error, '削除に失敗しました');
        toast.error(errorMessage);
      }
    }
    setDeleteDialogOpen(false);
    setItemToDelete(null);
  };

  // actionRendererに渡すハンドラをラップする
  // またはデフォルトのアクションレンダラーを提供する
  const renderActions = (item: T) => {
    if (actionRenderer) {
      // @ts-ignore
      return actionRenderer(item, { requestDelete });
    }

    // actionRendererがなく、リソース名がある場合は編集ボタンを直接表示
    if (resourceName && enableEdit) {
      return (
        <div className="flex justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation(); // 行クリックイベントの伝播を防ぐ
              const id = item[idField];
              if (editUrl) {
                router.push(editUrl(item));
              } else {
                router.push(`${computedBasePath}/${resourceName}/${id}/edit`);
              }
            }}
            className="flex items-center gap-2 border-gray-200 dark:border-gray-700"
          >
            <Edit className="h-4 w-4" />
            編集
          </Button>
        </div>
      );
    }

    return null;
  };

  // 行クリック時の処理
  const handleRowClick = (item: T) => {
    if (detailSections && detailSections.length > 0) {
      setSelectedItem(item);
      setDetailDialogOpen(true);
    } else if (onRowClick) {
      onRowClick(item);
    }
  };

  // React要素からテキストを抽出するヘルパー関数
  const extractTextFromReactNode = (node: React.ReactNode): string => {
    if (typeof node === 'string' || typeof node === 'number') {
      return String(node);
    }
    if (node === null || node === undefined) {
      return '';
    }
    if (Array.isArray(node)) {
      return node.map(extractTextFromReactNode).join('');
    }
    if (typeof node === 'object') {
      if ('props' in node && node.props) {
        if (node.props.children !== undefined) {
          return extractTextFromReactNode(node.props.children);
        }
      }
      // Badgeなどのコンポーネントの場合、childrenを探す
      if ('children' in node && node.children) {
        return extractTextFromReactNode(node.children as React.ReactNode);
      }
    }
    return '';
  };

  const handleDownloadCSV = () => {
    if (selectedIds.size === 0) {
      alert('ダウンロードする行を選択してください');
      return;
    }

    const selectedItems = sortedData.filter((item) => selectedIds.has(String(item[idField])));

    const csvColumns = columns.filter((col) => col.header && col.header !== '操作');
    const headers = csvColumns.map((col) => col.csvHeader || col.header);

    const rows = selectedItems.map((item) =>
      csvColumns.map((col) => {
        // csvValueが定義されている場合は優先
        if (col.csvValue) {
          const val = col.csvValue(item);
          return val !== null && val !== undefined ? String(val) : '';
        }
        // accessorKeyが定義されている場合はそれを使用
        if (col.accessorKey) {
          const val = item[col.accessorKey];
          if (val === null || val === undefined) return '';
          // isActiveの場合は「有効」「無効」を返す
          if (col.accessorKey === 'isActive' && typeof val === 'boolean') {
            return val ? '有効' : '無効';
          }
          if ((val as any) instanceof Date) return (val as Date).toLocaleString('ja-JP');
          const valStr = String(val);
          if (
            typeof val === 'string' &&
            !isNaN(Date.parse(valStr)) &&
            (col.accessorKey as string).toLowerCase().includes('at')
          ) {
            return new Date(valStr).toLocaleString('ja-JP');
          }
          return String(val);
        }
        // render関数がある場合は、renderの結果をテキスト化を試みる
        if (col.render) {
          try {
            const rendered = col.render(item);
            if (typeof rendered === 'string' || typeof rendered === 'number') {
              return String(rendered);
            }
            // React要素の場合は、テキストコンテンツを抽出
            const textContent = extractTextFromReactNode(rendered);
            if (textContent) return textContent;
          } catch (e) {
            // エラーが発生した場合は空文字列
            console.warn('Failed to extract text from render function:', e);
          }
        }
        return '';
      }),
    );

    const csvContent = [
      headers.map((header) => `"${String(header).replace(/"/g, '""')}"`).join(','),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const dateStr = new Date().toISOString().split('T')[0];
    const fileName = resourceName ? `${resourceName}_${dateStr}.csv` : `export_${dateStr}.csv`;
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 全選択状態の判定
  const allSelected =
    sortedData.length > 0 && sortedData.every((item) => selectedIds.has(String(item[idField])));
  const someSelected = paginatedData.some((item) => selectedIds.has(String(item[idField])));

  return (
    <div className="w-full">
      <div>
        {/* Header */}
        <div className="px-6 py-5">
          <div className="flex flex-wrap justify-between items-center">
            <div className="flex items-center gap-3">
              {(() => {
                const Icon = getIconByResourceName(resourceName);
                return Icon ? <Icon className="h-6 w-6 text-gray-600" /> : null;
              })()}
              <div>
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {computedTitle}
                </h1>
                {computedDescription && (
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {computedDescription}
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              {selectedIds.size > 0 && (
                <Button variant="outline" onClick={handleDownloadCSV} size="default">
                  <Download className="h-5 w-5 mr-2" />
                  CSV ({selectedIds.size})
                </Button>
              )}
              {computedCreateUrl && (
                <Link href={computedCreateUrl}>
                  <Button size="default">
                    {CreateButtonIcon && <CreateButtonIcon className="h-5 w-5 mr-2" />}
                    <span className="hidden md:inline">{computedCreateButtonLabel}</span>
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg text-sm">
              {extractErrorMessage(error, 'エラーが発生しました')}
            </div>
          )}

          {/* Search */}
          {(!hideSearch || customSearchBar) && (
            <div className="mb-6">
              {customSearchBar || (
                <div className="relative max-w-md">
                  <Input
                    type="text"
                    placeholder={searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-10"
                  />
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
                    🔍
                  </span>
                </div>
              )}
            </div>
          )}

          {/* List */}
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-white"></div>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">読み込み中...</p>
            </div>
          ) : filteredData.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">
                {searchQuery ? '検索結果がありません' : 'データがありません'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-full">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  itemsPerPage={itemsPerPage}
                  totalItems={currentTotalItems}
                />
              </div>
              <div className="rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50/50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-800">
                      <tr>
                        <th className="px-4 py-3 text-left w-12">
                          <Checkbox
                            checked={allSelected}
                            onCheckedChange={(checked) => handleSelectAll(checked === true)}
                            className={
                              someSelected && !allSelected ? 'data-[state=checked]:bg-gray-400' : ''
                            }
                          />
                        </th>
                        {columns.map((col, index) => (
                          <th
                            key={index}
                            className={`px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider select-none transition-colors ${
                              col.sortKey
                                ? 'cursor-pointer hover:bg-gray-100/50 dark:hover:bg-gray-800/50'
                                : ''
                            } ${col.className || ''}`}
                            onClick={() => col.sortKey && handleSort(col.sortKey)}
                          >
                            <div className="flex items-center gap-1.5">
                              <span>{col.header}</span>
                              {col.sortKey && (
                                <span className="text-gray-400">{getSortIcon(col.sortKey)}</span>
                              )}
                            </div>
                          </th>
                        ))}
                        {(onDelete || actionRenderer || (resourceName && enableEdit)) && (
                          <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider"></th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-900">
                      {paginatedData.map((item) => {
                        const isSelected = selectedIds.has(String(item[idField]));
                        return (
                          <tr
                            key={String(item[idField])}
                            onClick={() => handleRowClick(item)}
                            className={`group transition-all duration-150 ${
                              detailSections || onRowClick ? 'cursor-pointer' : ''
                            } ${
                              isSelected
                                ? 'bg-blue-50/50 dark:bg-blue-900/10'
                                : 'hover:bg-gray-50/50 dark:hover:bg-gray-800/30'
                            }`}
                          >
                            <td
                              className={`px-4 py-3.5 ${isSelected ? 'border-l-4 border-l-blue-500' : ''}`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Checkbox
                                checked={selectedIds.has(String(item[idField]))}
                                onCheckedChange={(checked) =>
                                  handleSelectRow(String(item[idField]), checked === true)
                                }
                              />
                            </td>
                            {columns.map((col, index) => {
                              // isActiveの場合は自動的にステータス表示
                              const isActiveColumn = col.accessorKey === 'isActive' && !col.render;
                              const isActiveValue =
                                isActiveColumn && col.accessorKey
                                  ? (item[col.accessorKey] as boolean)
                                  : undefined;
                              // csvValueが指定されている場合は、そのラベルを使用（例: 予約枠の「キャンセル」）
                              let inactiveLabel = '無効';
                              if (
                                col.csvValue &&
                                isActiveColumn &&
                                isActiveValue !== undefined &&
                                !isActiveValue
                              ) {
                                const csvResult = col.csvValue(item);
                                if (typeof csvResult === 'string' && csvResult !== '有効') {
                                  inactiveLabel = csvResult;
                                }
                              }

                              return (
                                <td
                                  key={index}
                                  className="px-4 py-3.5 text-sm text-gray-700 dark:text-gray-300"
                                >
                                  {col.render ? (
                                    col.render(item)
                                  ) : isActiveColumn && isActiveValue !== undefined ? (
                                    <span
                                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        isActiveValue
                                          ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                          : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                                      }`}
                                    >
                                      {isActiveValue ? '有効' : inactiveLabel}
                                    </span>
                                  ) : col.accessorKey ? (
                                    String(item[col.accessorKey])
                                  ) : (
                                    ''
                                  )}
                                </td>
                              );
                            })}
                            {(onDelete || actionRenderer || (resourceName && enableEdit)) && (
                              <td
                                className="px-4 py-3.5 text-center"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {renderActions(item) || (
                                  <div className="flex justify-center gap-1.5">
                                    {editUrl && enableEdit && (
                                      <Link href={editUrl(item)}>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          className="h-8 px-3 flex items-center gap-2 border-gray-200 dark:border-gray-700"
                                        >
                                          <Edit className="h-4 w-4" />
                                          編集
                                        </Button>
                                      </Link>
                                    )}
                                  </div>
                                )}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                itemsPerPage={itemsPerPage}
                totalItems={currentTotalItems}
              />
            </div>
          )}
        </div>
      </div>

      {/* 削除確認ダイアログ */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="削除の確認"
        description={
          itemToDelete
            ? `「${itemToDelete[itemNameColumn] || 'この項目'}」を削除します。この操作は取り消せません。`
            : ''
        }
        onConfirm={confirmDelete}
      />

      {/* 汎用詳細ダイアログ */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>詳細情報</DialogTitle>
            <DialogDescription>
              {selectedItem && (selectedItem[itemNameColumn] as any)}
            </DialogDescription>
          </DialogHeader>

          {selectedItem && detailSections && (
            <DetailContainer>
              {detailSections.map((section, index) => (
                <DetailSection key={index} title={section.title}>
                  {section.render ? (
                    section.render(selectedItem)
                  ) : section.icon ? (
                    <DetailFieldWithIcon icon={section.icon}>
                      {section.fields?.map((field, fieldIndex) => {
                        // isActiveの場合は自動的にステータス表示
                        const isActiveField = field.accessorKey === 'isActive' && !field.render;
                        const accessorKey = field.accessorKey;
                        const isActiveValue =
                          isActiveField && accessorKey
                            ? (selectedItem[accessorKey] as boolean)
                            : undefined;

                        return field.list ? (
                          <DetailList key={fieldIndex}>
                            {field.render ? field.render(selectedItem) : ''}
                          </DetailList>
                        ) : (
                          <span key={fieldIndex}>
                            {field.render ? (
                              field.render(selectedItem)
                            ) : isActiveField && isActiveValue !== undefined ? (
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  isActiveValue
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                    : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                                }`}
                              >
                                {isActiveValue ? '有効' : '無効'}
                              </span>
                            ) : accessorKey ? (
                              (selectedItem[accessorKey] as React.ReactNode)
                            ) : (
                              ''
                            )}
                          </span>
                        );
                      })}
                    </DetailFieldWithIcon>
                  ) : (
                    <DetailGrid cols={(section.cols || 1) as any}>
                      {section.fields?.map((field, fieldIndex) => {
                        // isActiveの場合は自動的にステータス表示
                        const isActiveField = field.accessorKey === 'isActive' && !field.render;
                        const accessorKey = field.accessorKey;
                        const isActiveValue =
                          isActiveField && accessorKey
                            ? (selectedItem[accessorKey] as boolean)
                            : undefined;

                        return (
                          <DetailField key={fieldIndex} label={field.label || ''}>
                            {field.render ? (
                              field.render(selectedItem)
                            ) : isActiveField && isActiveValue !== undefined ? (
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  isActiveValue
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                    : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                                }`}
                              >
                                {isActiveValue ? '有効' : '無効'}
                              </span>
                            ) : accessorKey ? (
                              (selectedItem[accessorKey] as React.ReactNode)
                            ) : (
                              ''
                            )}
                          </DetailField>
                        );
                      })}
                    </DetailGrid>
                  )}
                </DetailSection>
              ))}
            </DetailContainer>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
              閉じる
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
