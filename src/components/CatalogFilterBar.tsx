import React from 'react';
import type { CatalogFilterOptions } from '../types/archive';

interface CatalogFilterBarProps {
  options: CatalogFilterOptions;
  securityLevel: string;
  retentionPeriod: string;
  year: string;
  onSecurityLevelChange: (value: string) => void;
  onRetentionPeriodChange: (value: string) => void;
  onYearChange: (value: string) => void;
  onReset: () => void;
}

const selectClassName =
  'text-xs font-semibold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-1.5 px-3 focus:outline-hidden cursor-pointer';

/**
 * 条目检索结果页筛选条：密级、保管期限与年度下拉选项由检索
 * 数据集推导，与门类筛选签、关键词共同过滤结果。
 */
export const CatalogFilterBar: React.FC<CatalogFilterBarProps> = ({
  options,
  securityLevel,
  retentionPeriod,
  year,
  onSecurityLevelChange,
  onRetentionPeriodChange,
  onYearChange,
  onReset,
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <select
      aria-label="密级筛选"
      value={securityLevel}
      onChange={(e) => onSecurityLevelChange(e.target.value)}
      className={selectClassName}
    >
      <option value="全部">全部密级</option>
      {options.securityLevels.map((level) => (
        <option key={level} value={level}>
          {level}
        </option>
      ))}
    </select>
    <select
      aria-label="保管期限筛选"
      value={retentionPeriod}
      onChange={(e) => onRetentionPeriodChange(e.target.value)}
      className={selectClassName}
    >
      <option value="全部">全部保管期限</option>
      {options.retentionPeriods.map((period) => (
        <option key={period} value={period}>
          {period}
        </option>
      ))}
    </select>
    <select
      aria-label="年度筛选"
      value={year}
      onChange={(e) => onYearChange(e.target.value)}
      className={selectClassName}
    >
      <option value="全部">全部年度</option>
      {options.years.map((itemYear) => (
        <option key={itemYear} value={String(itemYear)}>
          {itemYear}年
        </option>
      ))}
    </select>
    {(securityLevel !== '全部' || retentionPeriod !== '全部' || year !== '全部') && (
      <button
        onClick={onReset}
        className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
      >
        重置筛选
      </button>
    )}
  </div>
);
