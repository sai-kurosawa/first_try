'use client';

import * as React from 'react';
import { SearchArea } from '@/components/common/SearchArea';
import { FormSelectField } from '@/components/common/FormField';
import { cn } from '@/lib/utils';

export interface FilterOption {
  value: string;
  label: string;
}

export interface SearchFilterAreaProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onSearch: () => void;
  onClear: () => void;
  searchPlaceholder?: string;
  filterLabel?: string;
  filterName?: string;
  filterValue?: string;
  onFilterChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  filterOptions?: FilterOption[];
  className?: string;
}

export const SearchFilterArea: React.FC<SearchFilterAreaProps> = ({
  searchTerm,
  onSearchChange,
  onSearch,
  onClear,
  searchPlaceholder = '検索...',
  filterLabel,
  filterName = 'filter',
  filterValue,
  onFilterChange,
  filterOptions,
  className,
}) => {
  return (
    <div className={cn('bg-white rounded-lg border border-gray-200 p-4 space-y-4', className)}>
      <SearchArea
        searchTerm={searchTerm}
        onSearchChange={onSearchChange}
        onSearch={onSearch}
        onClear={onClear}
        placeholder={searchPlaceholder}
      />
      {filterLabel && filterOptions && onFilterChange && (
        <div className="w-48">
          <FormSelectField
            label={filterLabel}
            name={filterName}
            value={filterValue || ''}
            onChange={onFilterChange}
            options={filterOptions}
          />
        </div>
      )}
    </div>
  );
};
