import React from 'react';
import type { DashboardTrendSummary } from '../types/archive';

interface DashboardTrendSummaryBarProps {
  summary: DashboardTrendSummary;
  /** 当前统计口径，如 本周 / 本月 */
  periodLabel: string;
}

/**
 * 工作台借阅趋势汇总条：借阅/归还合计、日均、净借出、归还比与
 * 峰值日随本周/本月切换联动，全部由当前趋势数据推导。
 */
export const DashboardTrendSummaryBar: React.FC<
  DashboardTrendSummaryBarProps
> = ({ summary, periodLabel }) => (
  <div className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-xs text-slate-500 dark:text-slate-400 font-mono flex flex-wrap gap-x-4 gap-y-1">
    <span>
      {periodLabel} {summary.dayCount} 天 · 借阅{' '}
      <span className="font-bold text-blue-600 dark:text-blue-400">
        {summary.totalBorrow}
      </span>{' '}
      件 · 归还{' '}
      <span className="font-bold text-emerald-600 dark:text-emerald-400">
        {summary.totalReturn}
      </span>{' '}
      件
    </span>
    <span>
      日均借阅 {summary.avgBorrowPerDay.toFixed(1)} 件 · 日均归还{' '}
      {summary.avgReturnPerDay.toFixed(1)} 件 · 归还比{' '}
      {summary.returnRatePct.toFixed(1)}%
    </span>
    <span>
      净借出{' '}
      <span
        className={
          summary.netBorrow > 0
            ? 'text-amber-600 dark:text-amber-400 font-bold'
            : undefined
        }
      >
        {summary.netBorrow} 件
      </span>
    </span>
    <span>
      借阅峰值 {summary.peakBorrowDate}（{summary.peakBorrow} 件）· 归还峰值{' '}
      {summary.peakReturnDate}（{summary.peakReturn} 件）
    </span>
  </div>
);
