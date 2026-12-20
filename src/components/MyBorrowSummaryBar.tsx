import React from 'react';
import type { MyBorrowSummary, MyBorrowTab } from '../types/archive';

interface MyBorrowSummaryBarProps {
  activeTab: MyBorrowTab;
  summary: MyBorrowSummary;
}

/**
 * 我的借阅筛选后汇总条：单数构成、去重借阅人 / 部门与借阅日期区间
 * 随全部筛选条件联动；未归还 / 超期只在借阅历史页签有意义。
 */
export const MyBorrowSummaryBar: React.FC<MyBorrowSummaryBarProps> = ({
  activeTab,
  summary,
}) => (
  <div className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs text-xs text-slate-500 font-mono flex flex-wrap gap-x-4 gap-y-1">
    <span>
      筛选后{' '}
      <span className="font-bold text-blue-600">{summary.filteredCount}</span>
      {' / '}
      {summary.tabTotalCount} 单
    </span>
    <span>电子档案 {summary.electronicCount} 单</span>
    <span>实体档案 {summary.physicalCount} 单</span>
    <span>借阅人 {summary.borrowerCount} 人</span>
    <span>借阅部门 {summary.deptCount} 个</span>
    {activeTab === 'history' && (
      <>
        <span>未归还 {summary.unreturnedCount} 单</span>
        <span className={summary.overdueCount > 0 ? 'text-rose-600 font-bold' : undefined}>
          超期 {summary.overdueCount} 单
        </span>
      </>
    )}
    <span>
      借阅日期 {summary.earliestBorrowDate} 至 {summary.latestBorrowDate}
    </span>
  </div>
);
