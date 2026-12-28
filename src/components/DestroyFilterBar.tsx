import React from 'react';
import type { DestroyFilterOptions } from '../types/archive';

interface DestroyFilterBarProps {
  options: DestroyFilterOptions;
  securityLevel: string;
  year: string;
  onSecurityLevelChange: (value: string) => void;
  onYearChange: (value: string) => void;
}

const selectClassName =
  'text-xs font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg py-1 px-2.5 focus:outline-hidden cursor-pointer';

/**
 * 档案销毁筛选条：密级与年度下拉选项由待销毁与已销毁两表
 * 推导，年度与左侧目录树共用同一状态、双向联动。
 */
export const DestroyFilterBar: React.FC<DestroyFilterBarProps> = ({
  options,
  securityLevel,
  year,
  onSecurityLevelChange,
  onYearChange,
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
      aria-label="年度筛选"
      value={year}
      onChange={(e) => onYearChange(e.target.value)}
      className={selectClassName}
    >
      <option value="全部年份">全部年度</option>
      {options.years.map((itemYear) => (
        <option key={itemYear} value={`${itemYear}年`}>
          {itemYear}年
        </option>
      ))}
    </select>
  </div>
);
