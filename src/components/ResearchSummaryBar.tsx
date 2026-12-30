import React from 'react';
import type { ResearchSummary } from '../types/archive';

interface ResearchSummaryBarProps {
  summary: ResearchSummary;
}

/**
 * 专题编研筛选后汇总条：筛选条数、已发布占比、涉及专题与发布渠道
 * 去重数、内部及以上密级与永久保管条数随全部筛选条件联动。
 */
export const ResearchSummaryBar: React.FC<ResearchSummaryBarProps> = ({
  summary,
}) => (
  <div className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs text-xs text-slate-500 font-mono flex flex-wrap gap-x-4 gap-y-1">
    <span>
      编研筛选后{' '}
      <span className="font-bold text-blue-600">{summary.filteredCount}</span>{' '}
      / {summary.totalCount} 条
    </span>
    <span>
      已发布 {summary.publishedCount} 条（{summary.publishRatePct}%）· 未发布{' '}
      <span
        className={
          summary.unpublishedCount > 0 ? 'text-amber-600 font-bold' : undefined
        }
      >
        {summary.unpublishedCount} 条
      </span>
    </span>
    <span>
      涉及专题 {summary.topicCount} 个 · 发布渠道 {summary.channelCount} 个
    </span>
    <span>
      内部及以上密级 {summary.internalOrAboveCount} 条 · 永久保管{' '}
      {summary.permanentCount} 条
    </span>
  </div>
);
