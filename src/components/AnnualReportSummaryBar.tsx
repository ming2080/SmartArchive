import React from 'react';
import type { AnnualReportSummary } from '../types/archive';

interface AnnualReportSummaryBarProps {
  summary: AnnualReportSummary;
}

/**
 * 档案年报筛选后汇总条：筛选家数、收进卷/件、馆藏与开放卷数（开放比例
 * 由两者推导）、数字化页数与三档报送状态家数随全部筛选条件联动。
 */
export const AnnualReportSummaryBar: React.FC<AnnualReportSummaryBarProps> = ({
  summary,
}) => (
  <div className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs text-xs text-slate-500 font-mono flex flex-wrap gap-x-4 gap-y-1">
    <span>
      年报筛选后{' '}
      <span className="font-bold text-emerald-600">{summary.filteredCount}</span>{' '}
      / {summary.totalCount} 家
    </span>
    <span>
      2026年收进 {summary.inflowVolume.toLocaleString()} 卷 ·{' '}
      {summary.inflowFiles.toLocaleString()} 件
    </span>
    <span>
      馆藏 {summary.totalVolume.toLocaleString()} 卷 · 开放{' '}
      {summary.openVolume.toLocaleString()} 卷（{summary.openRatePct}%）
    </span>
    <span>数字化 {summary.digitalPages.toLocaleString()} 页</span>
    <span>
      已上报国家局 {summary.reportedCount} 家 · 已汇总核实{' '}
      {summary.verifiedCount} 家 ·{' '}
      <span
        className={
          summary.reviewingCount > 0 ? 'text-amber-600 font-bold' : undefined
        }
      >
        初审复核中 {summary.reviewingCount} 家
      </span>
    </span>
  </div>
);
