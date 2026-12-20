import React from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';
import type { MyBorrowFilter, MyBorrowFilterOptions, MyBorrowTab } from '../types/archive';

interface MyBorrowFilterBarProps {
  activeTab: MyBorrowTab;
  filter: MyBorrowFilter;
  options: MyBorrowFilterOptions;
  hasActiveFilter: boolean;
  onFilterChange: (patch: Partial<MyBorrowFilter>) => void;
  onSearch: () => void;
  onOpenAdvancedSearch: () => void;
  onReset: () => void;
}

const selectClassName =
  'px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden';

/**
 * 我的借阅筛选栏：关键字与借阅类型 / 状态 / 门类下拉（选项由当前
 * 页签数据推导），高级检索与重置入口；待审批页签状态恒为待审批，
 * 不再提供状态下拉，避免出现无意义选项。
 */
export const MyBorrowFilterBar: React.FC<MyBorrowFilterBarProps> = ({
  activeTab,
  filter,
  options,
  hasActiveFilter,
  onFilterChange,
  onSearch,
  onOpenAdvancedSearch,
  onReset,
}) => (
  <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">借阅单号:</span>
      <input
        type="text"
        placeholder="请输入借阅单号、档号或关键字..."
        value={filter.keyword}
        onChange={(e) => onFilterChange({ keyword: e.target.value })}
        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden w-64"
      />
      <label className="flex items-center gap-1.5 text-xs text-slate-500">
        <span>借阅类型</span>
        <select
          value={filter.borrowType}
          onChange={(e) => onFilterChange({ borrowType: e.target.value })}
          className={selectClassName}
        >
          <option value="">全部类型</option>
          {options.borrowTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>
      {activeTab === 'history' && (
        <label className="flex items-center gap-1.5 text-xs text-slate-500">
          <span>状态</span>
          <select
            value={filter.status}
            onChange={(e) => onFilterChange({ status: e.target.value })}
            className={selectClassName}
          >
            <option value="">全部状态</option>
            {options.statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="flex items-center gap-1.5 text-xs text-slate-500">
        <span>档案门类</span>
        <select
          value={filter.category}
          onChange={(e) => onFilterChange({ category: e.target.value })}
          className={selectClassName}
        >
          <option value="">全部门类</option>
          {options.categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={onSearch}
        className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1"
      >
        <Search className="w-3.5 h-3.5" />
        <span>检索</span>
      </button>
      <button
        type="button"
        onClick={onOpenAdvancedSearch}
        className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1"
      >
        <Filter className="w-3.5 h-3.5" />
        <span>高级检索</span>
        {(filter.borrower || filter.dept) && (
          <span className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold">
            已启用
          </span>
        )}
      </button>
      {hasActiveFilter && (
        <button
          type="button"
          onClick={onReset}
          className="px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:text-blue-600 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>重置筛选</span>
        </button>
      )}
    </div>

    <div className="text-xs text-slate-500 font-mono shrink-0">
      当前视图：<span className="font-bold text-slate-900 dark:text-white">{activeTab === 'pending' ? '待审批借阅工单' : '历史借阅归档履历'}</span>
    </div>
  </div>
);
