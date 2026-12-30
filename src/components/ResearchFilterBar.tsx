import React from 'react';
import { Filter, RotateCcw } from 'lucide-react';
import type { ResearchFilterOptions } from '../types/archive';

interface ResearchFilterBarProps {
  options: ResearchFilterOptions;
  publishStatus: string;
  securityLevel: string;
  retention: string;
  publishChannel: string;
  onPublishStatusChange: (value: string) => void;
  onSecurityLevelChange: (value: string) => void;
  onRetentionChange: (value: string) => void;
  onPublishChannelChange: (value: string) => void;
  onReset: () => void;
}

const selectClassName =
  'px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500';

/**
 * 专题编研筛选条：新增发布状态、密级、保管期限与发布渠道四组筛选，
 * 下拉选项全部由当前编研清单推导，与左侧专题树、题名检索共同过滤。
 */
export const ResearchFilterBar: React.FC<ResearchFilterBarProps> = ({
  options,
  publishStatus,
  securityLevel,
  retention,
  publishChannel,
  onPublishStatusChange,
  onSecurityLevelChange,
  onRetentionChange,
  onPublishChannelChange,
  onReset,
}) => {
  const groups: Array<{
    label: string;
    allLabel: string;
    value: string;
    values: string[];
    onChange: (value: string) => void;
  }> = [
    { label: '发布状态：', allLabel: '全部发布状态', value: publishStatus, values: options.publishStatuses, onChange: onPublishStatusChange },
    { label: '密级：', allLabel: '全部密级', value: securityLevel, values: options.securityLevels, onChange: onSecurityLevelChange },
    { label: '保管期限：', allLabel: '全部保管期限', value: retention, values: options.retentions, onChange: onRetentionChange },
    { label: '发布渠道：', allLabel: '全部发布渠道', value: publishChannel, values: options.publishChannels, onChange: onPublishChannelChange },
  ];
  const hasActiveFilter = groups.some((group) => group.value !== '全部');
  return (
    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          {groups.map((group, index) => {
            // 当前筛选值若已不在清单中（如条目被移除），仍保留在下拉里以便看清与清除
            const values =
              group.value !== '全部' && !group.values.includes(group.value)
                ? [...group.values, group.value]
                : group.values;
            return (
              <div
                key={group.label}
                className={`flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-medium${index > 0 ? ' ml-2' : ''}`}
              >
                {index === 0 && <Filter className="w-3.5 h-3.5" />}
                <span>{group.label}</span>
                <select
                  value={group.value}
                  onChange={(e) => group.onChange(e.target.value)}
                  className={selectClassName}
                >
                  <option value="全部">{group.allLabel}</option>
                  {values.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={onReset}
            className="text-blue-600 dark:text-blue-400 hover:text-blue-700 text-[11px] flex items-center gap-0.5"
          >
            <RotateCcw className="w-3 h-3" />
            重置筛选
          </button>
        )}
      </div>
    </div>
  );
};
