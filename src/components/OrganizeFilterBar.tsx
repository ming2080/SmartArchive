import React from 'react';
import type { OrganizeFilterOptions } from '../types/archive';

interface OrganizeFilterBarProps {
  options: OrganizeFilterOptions;
  status: string;
  source: string;
  securityLevel: string;
  retention: string;
  onStatusChange: (value: string) => void;
  onSourceChange: (value: string) => void;
  onSecurityLevelChange: (value: string) => void;
  onRetentionChange: (value: string) => void;
}

const selectClassName =
  'text-xs font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg py-1 px-2.5 focus:outline-hidden cursor-pointer';

/**
 * 档案整理筛选条：状态、来源、密级与保管期限下拉选项由当前
 * 页签清单推导，与左侧目录树、分类表及题名检索共同过滤两表。
 */
export const OrganizeFilterBar: React.FC<OrganizeFilterBarProps> = ({
  options,
  status,
  source,
  securityLevel,
  retention,
  onStatusChange,
  onSourceChange,
  onSecurityLevelChange,
  onRetentionChange,
}) => {
  const groups: Array<{
    label: string;
    allLabel: string;
    value: string;
    values: string[];
    onChange: (value: string) => void;
  }> = [
    { label: '档案状态筛选', allLabel: '全部状态', value: status, values: options.statuses, onChange: onStatusChange },
    { label: '档案来源筛选', allLabel: '全部来源', value: source, values: options.sources, onChange: onSourceChange },
    { label: '密级筛选', allLabel: '全部密级', value: securityLevel, values: options.securityLevels, onChange: onSecurityLevelChange },
    { label: '保管期限筛选', allLabel: '全部期限', value: retention, values: options.retentions, onChange: onRetentionChange },
  ];
  return (
    <div className="flex flex-wrap items-center gap-2">
      {groups.map((group) => (
        <select
          key={group.label}
          aria-label={group.label}
          value={group.value}
          onChange={(e) => group.onChange(e.target.value)}
          className={selectClassName}
        >
          <option value="全部">{group.allLabel}</option>
          {group.values.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      ))}
    </div>
  );
};
