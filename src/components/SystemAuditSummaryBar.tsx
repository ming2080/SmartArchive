import React from 'react';
import type { SystemAuditSummary } from '../types/archive';

/** 系统审计筛选后汇总条：随搜索与五组下拉筛选联动 */
export const SystemAuditSummaryBar: React.FC<{
  summary: SystemAuditSummary;
}> = ({ summary }) => (
  <div className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs text-xs text-slate-500 font-mono flex flex-wrap gap-x-4 gap-y-1">
    <span>
      筛选后日志{' '}
      <span className="font-bold text-blue-600">{summary.filteredCount}</span> /{' '}
      {summary.totalCount} 条
    </span>
    <span
      className={
        summary.highRiskCount > 0 ? 'text-red-600 font-bold' : undefined
      }
    >
      高风险 {summary.highRiskCount} 条
    </span>
    <span
      className={
        summary.warningCount > 0 ? 'text-amber-600 font-bold' : undefined
      }
    >
      警告 {summary.warningCount} 条
    </span>
    <span
      className={summary.failedCount > 0 ? 'text-red-600 font-bold' : undefined}
    >
      失败 {summary.failedCount} 条
    </span>
    <span>
      操作人员 {summary.operatorCount} 人 · 模块 {summary.moduleCount} 个
    </span>
    <span>
      时间 {summary.earliestTime}
      {summary.latestTime !== summary.earliestTime
        ? ` 至 ${summary.latestTime}`
        : ''}
    </span>
  </div>
);
