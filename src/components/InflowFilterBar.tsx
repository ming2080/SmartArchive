import React from 'react';
import type { InflowSummary } from '../types/archive';

interface InflowFilterBarProps {
  statuses: string[];
  sources: string[];
  selectedStatus: string;
  selectedSource: string;
  summary: InflowSummary;
  onStatusChange: (status: string) => void;
  onSourceChange: (source: string) => void;
}

const selectClassName =
  'px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden';

/** 档案收集页状态 / 来源筛选与筛选后汇总（随全部筛选条件联动） */
export const InflowFilterBar: React.FC<InflowFilterBarProps> = ({
  statuses,
  sources,
  selectedStatus,
  selectedSource,
  summary,
  onStatusChange,
  onSourceChange,
}) => (
  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-wrap items-center justify-between gap-3">
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <label className="flex items-center gap-1.5 text-slate-500">
        <span>档案状态</span>
        <select
          value={selectedStatus}
          onChange={(e) => onStatusChange(e.target.value)}
          className={selectClassName}
        >
          <option value="全部状态">全部状态</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-1.5 text-slate-500">
        <span>来源</span>
        <select
          value={selectedSource}
          onChange={(e) => onSourceChange(e.target.value)}
          className={selectClassName}
        >
          <option value="全部来源">全部来源</option>
          {sources.map((source) => (
            <option key={source} value={source}>
              {source}
            </option>
          ))}
        </select>
      </label>
    </div>

    <div className="text-xs text-slate-500 font-mono flex flex-wrap gap-x-3 gap-y-1">
      <span>
        筛选后文件 <span className="font-bold text-blue-600">{summary.fileCount}</span> 条
      </span>
      <span>
        案卷 <span className="font-bold text-blue-600">{summary.volumeCount}</span> 卷
      </span>
      <span>收集中 {summary.collectingCount}</span>
      <span>待处理 {summary.awaitingCount}</span>
      <span>已提交 {summary.submittedCount}</span>
      <span>已审查 {summary.reviewedCount}</span>
    </div>
  </div>
);
