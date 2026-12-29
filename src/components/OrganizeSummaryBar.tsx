import React from 'react';
import type { OrganizeSummary } from '../types/archive';

interface OrganizeSummaryBarProps {
  summary: OrganizeSummary;
  selectedCount: number;
  tabLabel: string;
}

/**
 * 档案整理筛选后汇总条：筛选条数、整编中/已归档、内部及以上
 * 密级与目录/分类数随全部筛选条件联动，已选数随勾选联动。
 */
export const OrganizeSummaryBar: React.FC<OrganizeSummaryBarProps> = ({
  summary,
  selectedCount,
  tabLabel,
}) => (
  <div className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs text-xs text-slate-500 font-mono flex flex-wrap gap-x-4 gap-y-1">
    <span>
      {tabLabel}筛选后{' '}
      <span className="font-bold text-blue-600">{summary.filteredCount}</span> /{' '}
      {summary.totalCount} 条
    </span>
    <span>
      已选 <span className="font-bold text-blue-600">{selectedCount}</span> 条
    </span>
    <span>整编中 {summary.organizingCount} 条</span>
    <span>已归档 {summary.archivedCount} 条</span>
    <span
      className={
        summary.internalOrAboveCount > 0
          ? 'text-rose-600 font-bold'
          : undefined
      }
    >
      内部及以上密级 {summary.internalOrAboveCount} 条
    </span>
    <span>
      涉及目录 {summary.folderCount} 个 · 分类 {summary.categoryCount} 个
    </span>
  </div>
);
