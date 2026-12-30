import React from 'react';
import { Download, Filter, RotateCcw, Search } from 'lucide-react';
import type { AnnualReportFilterOptions } from '../types/archive';

interface AnnualReportFilterBarProps {
  options: AnnualReportFilterOptions;
  orgType: string;
  reportStatus: string;
  auditor: string;
  searchKey: string;
  onOrgTypeChange: (value: string) => void;
  onReportStatusChange: (value: string) => void;
  onAuditorChange: (value: string) => void;
  onSearchKeyChange: (value: string) => void;
  onReset: () => void;
  onExport: () => void;
}

const selectClassName =
  'px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-emerald-500';

/**
 * 档案年报筛选条：机构类别、报送状态与审核人下拉选项由年报清单推导
 * （原机构类别只写死 5 类、清单实际 11 类），与检索词共同过滤年报表。
 */
export const AnnualReportFilterBar: React.FC<AnnualReportFilterBarProps> = ({
  options,
  orgType,
  reportStatus,
  auditor,
  searchKey,
  onOrgTypeChange,
  onReportStatusChange,
  onAuditorChange,
  onSearchKeyChange,
  onReset,
  onExport,
}) => {
  const groups: Array<{
    label: string;
    allValue: string;
    allLabel: string;
    value: string;
    values: string[];
    onChange: (value: string) => void;
  }> = [
    { label: '机构类别：', allValue: '全部类别', allLabel: '全部机构类别', value: orgType, values: options.orgTypes, onChange: onOrgTypeChange },
    { label: '报送状态：', allValue: '全部状态', allLabel: '全部报送状态', value: reportStatus, values: options.reportStatuses, onChange: onReportStatusChange },
    { label: '审核人：', allValue: '全部审核人', allLabel: '全部审核人', value: auditor, values: options.auditors, onChange: onAuditorChange },
  ];
  return (
    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          {groups.map((group, index) => (
            <React.Fragment key={group.label}>
              <div
                className={`flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-medium${index > 0 ? ' ml-2' : ''}`}
              >
                {index === 0 && <Filter className="w-3.5 h-3.5" />}
                <span>{group.label}</span>
              </div>
              <select
                aria-label={group.label.replace('：', '')}
                value={group.value}
                onChange={(e) => group.onChange(e.target.value)}
                className={selectClassName}
              >
                <option value={group.allValue}>{group.allLabel}</option>
                {group.values.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </React.Fragment>
          ))}

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchKey}
              onChange={(e) => onSearchKeyChange(e.target.value)}
              placeholder="全宗号 / 单位名称 / 审核人..."
              className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 w-56 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重置</span>
          </button>
          <button
            onClick={onExport}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出年报总表</span>
          </button>
        </div>
      </div>
    </div>
  );
};
