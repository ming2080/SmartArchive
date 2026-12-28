import React from 'react';
import type { CatalogSummary } from '../types/archive';

interface CatalogSummaryBarProps {
  summary: CatalogSummary;
  selectedCount: number;
  favoriteCount: number;
}

/**
 * 条目检索筛选后汇总条：筛选条数、涉密与永久保管、门类与责任者
 * 去重数、年度区间随筛选联动，已选与已收藏数随勾选联动。
 */
export const CatalogSummaryBar: React.FC<CatalogSummaryBarProps> = ({
  summary,
  selectedCount,
  favoriteCount,
}) => (
  <div className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs text-xs text-slate-500 font-mono flex flex-wrap gap-x-4 gap-y-1">
    <span>
      筛选后条目{' '}
      <span className="font-bold text-blue-600">{summary.filteredCount}</span> /{' '}
      {summary.totalCount} 条
    </span>
    <span>
      已选 <span className="font-bold text-blue-600">{selectedCount}</span> 条 ·
      已收藏 {favoriteCount} 条
    </span>
    <span
      className={
        summary.classifiedCount > 0 ? 'text-rose-600 font-bold' : undefined
      }
    >
      秘密 / 机密 {summary.classifiedCount} 条
    </span>
    <span>永久保管 {summary.permanentCount} 条</span>
    <span>
      门类 {summary.categoryCount} 类 · 责任者 {summary.authorCount} 个
    </span>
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
