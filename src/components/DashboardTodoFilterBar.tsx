import React from 'react';
import type {
  DashboardTodoFilter,
  DashboardTodoFilterOption,
} from '../types/archive';

interface DashboardTodoFilterBarProps {
  options: DashboardTodoFilterOption[];
  value: DashboardTodoFilter;
  onChange: (value: DashboardTodoFilter) => void;
}

/**
 * 工作台待办筛选页签：每个页签带由待办清单按类型推导的条数，
 * 无待办的类型禁用，避免点进空列表。
 */
export const DashboardTodoFilterBar: React.FC<DashboardTodoFilterBarProps> = ({
  options,
  value,
  onChange,
}) => (
  <div className="flex items-center gap-1 text-xs">
    {options.map((option) => {
      const isActive = value === option.key;
      const isEmpty = option.count === 0;
      return (
        <button
          key={option.key}
          type="button"
          disabled={isEmpty && !isActive}
          onClick={() => onChange(option.key)}
          className={`px-2.5 py-1 rounded-md transition-colors ${
            isActive
              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold'
              : isEmpty
                ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {option.label}
          <span className="ml-1 font-mono text-[10px] opacity-80">
            {option.count}
          </span>
        </button>
      );
    })}
  </div>
);
