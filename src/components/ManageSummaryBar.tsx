import React from 'react';
import type { ManageSummary } from '../types/archive';

interface ManageSummaryBarProps {
  summary: ManageSummary;
}

/**
 * 档案管理筛选后汇总条：文件 / 案卷条数、永久保管、涉密、待鉴定与
 * 借阅锁定 / 转交中随目录、分类、状态、期限与搜索联动。
 */
export const ManageSummaryBar: React.FC<ManageSummaryBarProps> = ({ summary }) => (
  <div className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs text-xs text-slate-500 font-mono flex flex-wrap gap-x-4 gap-y-1">
    <span>
      筛选后文件{' '}
      <span className="font-bold text-blue-600">{summary.fileCount}</span> 条
    </span>
    <span>
      案卷 <span className="font-bold text-blue-600">{summary.volumeCount}</span> 卷
    </span>
    <span>永久保管 {summary.permanentCount} 条</span>
    <span>秘密 / 机密 {summary.classifiedCount} 条</span>
    <span className={summary.pendingCount > 0 ? 'text-amber-600 font-bold' : undefined}>
      待鉴定 {summary.pendingCount} 条
    </span>
    <span className={summary.lockedCount > 0 ? 'text-rose-600 font-bold' : undefined}>
      借阅锁定 / 转交中 {summary.lockedCount} 条
    </span>
    <span>
      案卷卷内 {summary.volumeFileCount} 件 / {summary.volumePageCount} 页
    </span>
  </div>
);
