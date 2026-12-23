import React from 'react';
import { Download, Search } from 'lucide-react';
import type { AuditFilterOptions } from '../types/archive';

interface SystemAuditFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  options: AuditFilterOptions;
  roleFilter: string;
  riskFilter: string;
  operationFilter: string;
  moduleFilter: string;
  resultFilter: string;
  onFilterChange: (
    key: 'role' | 'risk' | 'operation' | 'module' | 'result',
    value: string,
  ) => void;
  onExport: () => void;
}

const selectClass =
  'px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden';

/** 系统审计筛选栏：五组下拉选项全部由审计日志推导 */
export const SystemAuditFilterBar: React.FC<SystemAuditFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  options,
  roleFilter,
  riskFilter,
  operationFilter,
  moduleFilter,
  resultFilter,
  onFilterChange,
  onExport,
}) => {
  const groups: Array<{
    label: string;
    key: 'role' | 'risk' | 'operation' | 'module' | 'result';
    value: string;
    allLabel: string;
    items: string[];
  }> = [
    { label: '角色类别', key: 'role', value: roleFilter, allLabel: '全部角色', items: options.roles },
    { label: '安全级别', key: 'risk', value: riskFilter, allLabel: '全部级别', items: options.securityLevels },
    { label: '操作类型', key: 'operation', value: operationFilter, allLabel: '全部类型', items: options.operationTypes },
    { label: '操作模块', key: 'module', value: moduleFilter, allLabel: '全部模块', items: options.modules },
    { label: '操作结果', key: 'result', value: resultFilter, allLabel: '全部结果', items: options.results },
  ];
  return (
    <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3 flex-1">
        <div className="relative w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="搜索日志编号、操作人员、IP地址、模块..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden"
          />
        </div>
        {groups.map((group) => (
          <div
            key={group.key}
            className="flex items-center gap-1.5 text-xs text-slate-500"
          >
            <span>{group.label}:</span>
            <select
              value={group.value}
              onChange={(e) => onFilterChange(group.key, e.target.value)}
              className={selectClass}
            >
              <option value={group.allLabel}>{group.allLabel}</option>
              {group.items.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <button
        onClick={onExport}
        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-50 flex items-center gap-1.5"
      >
        <Download className="w-3.5 h-3.5" />
        <span>导出审计日志</span>
      </button>
    </div>
  );
};
