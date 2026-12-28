import React from 'react';
import type { DestroySummary } from '../types/archive';

interface DestroySummaryBarProps {
  summary: DestroySummary;
  selectedCount: number;
  tabLabel: string;
}

/**
 * 档案销毁筛选后汇总条：筛选条数、内部及以上密级、目录数与
 * 年度区间随目录、年度、密级与题名筛选联动，已选数随勾选联动。
 */
export const DestroySummaryBar: React.FC<DestroySummaryBarProps> = ({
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
    <span
      className={
        summary.internalOrAboveCount > 0
          ? 'text-rose-600 font-bold'
          : undefined
      }
    >
      内部及以上密级 {summary.internalOrAboveCount} 条
    </span>
    <span>涉及目录 {summary.folderCount} 个</span>
    {summary.filteredCount > 0 && (
      <span>
        年度 {summary.earliestYear}
        {summary.latestYear !== summary.earliestYear
          ? ` - ${summary.latestYear}`
          : ''}
      </span>
    )}
  </div>
);
