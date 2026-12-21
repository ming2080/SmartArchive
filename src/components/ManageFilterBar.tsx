import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { ManageFilterOptions } from '../types/archive';

interface ManageFilterBarProps {
  activeTab: 'files' | 'volumes';
  options: ManageFilterOptions;
  selectedStatus: string;
  selectedRetention: string;
  hasActiveFilters: boolean;
  onStatusChange: (status: string) => void;
  onRetentionChange: (retention: string) => void;
  onReset: () => void;
}

/**
 * 档案管理状态 / 保管期限筛选条：状态选项随文件 / 案卷页签切换
 * （各页签只列实际出现的取值），保管期限两页签共用一份。
 */
export const ManageFilterBar: React.FC<ManageFilterBarProps> = ({
  activeTab,
  options,
  selectedStatus,
  selectedRetention,
  hasActiveFilters,
  onStatusChange,
  onRetentionChange,
  onReset,
}) => {
  const statuses =
    activeTab === 'files' ? options.fileStatuses : options.volumeStatuses;
  const selectClass =
    'px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden';
  return (
    <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-wrap items-center gap-3 text-xs">
      <label className="flex items-center gap-1.5 text-slate-500">
        <span>档案状态</span>
        <select
          value={selectedStatus}
          onChange={(e) => onStatusChange(e.target.value)}
          className={selectClass}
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
        <span>保管期限</span>
        <select
          value={selectedRetention}
          onChange={(e) => onRetentionChange(e.target.value)}
          className={selectClass}
        >
          <option value="全部期限">全部期限</option>
          {options.retentions.map((retention) => (
            <option key={retention} value={retention}>
              {retention}
            </option>
          ))}
        </select>
      </label>
      {hasActiveFilters && (
        <button
          onClick={onReset}
          className="px-2.5 py-1.5 rounded-lg bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700 transition-colors flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" />
          <span>重置筛选</span>
        </button>
      )}
    </div>
  );
};
