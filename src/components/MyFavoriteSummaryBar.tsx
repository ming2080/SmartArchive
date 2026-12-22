import React from 'react';
import type { MyFavoritesSummary } from '../types/archive';

interface MyFavoriteSummaryBarProps {
  summary: MyFavoritesSummary;
  selectedCount: number;
}

/**
 * 我的收藏筛选后汇总条：筛选条数、涉密与永久保管、门类与全宗
 * 去重数、年度区间随快速检索与高级检索联动，已选数随勾选联动。
 */
export const MyFavoriteSummaryBar: React.FC<MyFavoriteSummaryBarProps> = ({
  summary,
  selectedCount,
}) => (
  <div className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs text-xs text-slate-500 font-mono flex flex-wrap gap-x-4 gap-y-1">
    <span>
      筛选后收藏{' '}
      <span className="font-bold text-blue-600">{summary.filteredCount}</span> /{' '}
      {summary.totalCount} 条
    </span>
    <span>
      已选 <span className="font-bold text-blue-600">{selectedCount}</span> 条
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
      门类 {summary.categoryCount} 类 · 全宗 {summary.fondsCount} 个
    </span>
    <span>
      年度 {summary.earliestYear}
      {summary.latestYear !== summary.earliestYear
        ? ` - ${summary.latestYear}`
        : ''}
    </span>
  </div>
);
