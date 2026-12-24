import React from 'react';
import type {
  AppraisalApprovalFilter,
  AppraisalApprovalFilterOptions,
} from '../types/archive';

interface AppraisalApprovalFilterBarProps {
  options: AppraisalApprovalFilterOptions;
  filter: AppraisalApprovalFilter;
  /** 审批结果筛选仅在审批历史页签展示 */
  showApproveResult: boolean;
  onFilterChange: (
    key: 'type' | 'result' | 'approveResult',
    value: string,
  ) => void;
  onReset: () => void;
}

const selectClass =
  'px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden';

/** 鉴定审批筛选栏：三组下拉选项全部由待审批与历史清单推导 */
export const AppraisalApprovalFilterBar: React.FC<
  AppraisalApprovalFilterBarProps
> = ({ options, filter, showApproveResult, onFilterChange, onReset }) => {
  const groups: Array<{
    label: string;
    key: 'type' | 'result' | 'approveResult';
    value: string;
    allLabel: string;
    items: string[];
  }> = [
    {
      label: '鉴定类型',
      key: 'type',
      value: filter.type,
      allLabel: '全部类型',
      items: options.types,
    },
    {
      label: '鉴定结果',
      key: 'result',
      value: filter.result,
      allLabel: '全部结果',
      items: options.results,
    },
    ...(showApproveResult
      ? [
          {
            label: '审批结果',
            key: 'approveResult' as const,
            value: filter.approveResult,
            allLabel: '全部审批结果',
            items: options.approveResults,
          },
        ]
      : []),
  ];
  const hasActiveFilter =
    filter.type !== '全部类型' ||
    filter.result !== '全部结果' ||
    (showApproveResult && filter.approveResult !== '全部审批结果');
  return (
    <div className="flex flex-wrap items-center gap-3">
      {groups.map((group) => (
        <div
          key={group.key}
          className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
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
      {hasActiveFilter && (
        <button
          onClick={onReset}
          className="text-xs text-slate-400 hover:text-red-500 underline"
        >
          清除筛选
        </button>
      )}
    </div>
  );
};
