import React from 'react';
import type {
  ExpirationAppraisalSummary,
  TaskAppraisalSummary,
} from '../types/archive';

const BAR_CLASS =
  'px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs text-xs text-slate-500 dark:text-slate-400 font-mono flex flex-wrap gap-x-4 gap-y-1';

/** 保管到期筛选后汇总条：随目录、年度与题名检索联动 */
export const ExpirationAppraisalSummaryBar: React.FC<{
  summary: ExpirationAppraisalSummary;
}> = ({ summary }) => (
  <div className={BAR_CLASS}>
    <span>
      筛选后记录{' '}
      <span className="font-bold text-blue-600">{summary.filteredCount}</span> /{' '}
      {summary.totalCount} 条
    </span>
    <span>
      待鉴定 {summary.pendingCount} 条 · 已延期 {summary.extendedCount} 条 ·{' '}
      <span className={summary.destroyCount > 0 ? 'text-red-600 font-bold' : undefined}>
        待销毁 {summary.destroyCount} 条
      </span>
    </span>
    <span
      className={summary.classifiedCount > 0 ? 'text-amber-600 font-bold' : undefined}
    >
      涉密 {summary.classifiedCount} 条
    </span>
    <span>已选中 {summary.selectedCount} 条</span>
    <span>
      年度 {summary.earliestYear}
      {summary.latestYear !== summary.earliestYear
        ? ` 至 ${summary.latestYear}`
        : ''}
    </span>
  </div>
);

/** 保管 / 密级鉴定筛选后汇总条：随目录、状态签与题名检索联动 */
export const TaskAppraisalSummaryBar: React.FC<{
  summary: TaskAppraisalSummary;
}> = ({ summary }) => (
  <div className={BAR_CLASS}>
    <span>
      筛选后记录{' '}
      <span className="font-bold text-blue-600">{summary.filteredCount}</span> /{' '}
      {summary.totalCount} 条
    </span>
    <span>
      待鉴定 {summary.pendingCount} 条 · 审批中 {summary.reviewingCount} 条 ·
      已通过 {summary.approvedCount} 条 ·{' '}
      <span className={summary.rejectedCount > 0 ? 'text-red-600 font-bold' : undefined}>
        被驳回 {summary.rejectedCount} 条
      </span>
    </span>
    <span>申请人 {summary.applicantCount} 人</span>
    <span>
      申请时间 {summary.earliestTime}
      {summary.latestTime !== summary.earliestTime
        ? ` 至 ${summary.latestTime}`
        : ''}
    </span>
  </div>
);
