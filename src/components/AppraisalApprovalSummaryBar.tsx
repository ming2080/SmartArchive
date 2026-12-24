import React from 'react';
import type { AppraisalApprovalSummary } from '../types/archive';

/** 鉴定审批筛选后汇总条：随申请人检索与三组下拉筛选联动 */
export const AppraisalApprovalSummaryBar: React.FC<{
  summary: AppraisalApprovalSummary;
  /** 历史页签额外展示同意 / 不同意构成 */
  showApproveResult: boolean;
}> = ({ summary, showApproveResult }) => (
  <div className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs text-xs text-slate-500 dark:text-slate-400 font-mono flex flex-wrap gap-x-4 gap-y-1">
    <span>
      筛选后记录{' '}
      <span className="font-bold text-blue-600">{summary.filteredCount}</span> /{' '}
      {summary.totalCount} 条
    </span>
    <span>
      保管鉴定 {summary.custodyCount} 条 · 密级鉴定{' '}
      {summary.classificationCount} 条
    </span>
    <span>申请人 {summary.applicantCount} 人</span>
    <span
      className={
        summary.destroyCount > 0 ? 'text-amber-600 font-bold' : undefined
      }
    >
      销毁档案 {summary.destroyCount} 条
    </span>
    {showApproveResult && (
      <span>
        同意 {summary.agreedCount} 条 ·{' '}
        <span
          className={
            summary.rejectedCount > 0 ? 'text-red-600 font-bold' : undefined
          }
        >
          不同意 {summary.rejectedCount} 条
        </span>
      </span>
    )}
    <span>
      申请时间 {summary.earliestTime}
      {summary.latestTime !== summary.earliestTime
        ? ` 至 ${summary.latestTime}`
        : ''}
    </span>
  </div>
);
