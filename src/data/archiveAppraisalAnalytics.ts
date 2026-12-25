import type {
  AppraisalStatusPill,
  AppraisalTaskItem,
  ArchiveAppraisalTreeNode,
  ExpirationAppraisalSummary,
  ExpirationItem,
  TaskAppraisalSummary,
} from '../types/archive';

/**
 * 档案鉴定页数据驱动：目录树、任务状态计数签与三页签筛选后汇总
 * 均由保管到期、保管鉴定、密级鉴定三份清单推导，不再手写。
 * 口径：
 * - 目录树门类按三份清单合并后的首次出现顺序排列，节点条数为三页签合计；
 * - 节点年度只取保管到期清单中该门类的实际年度并降序（任务清单无年度字段，
 *   原手写树里的 2026 / 2025 年在到期清单中无对应记录，点击只能筛出空表，
 *   故不再展示）；
 * - 状态签固定五档顺序，条数由对应任务清单实时计数，处理任务后随之变化；
 * - 汇总条随当前筛选结果联动，涉密为秘密与机密合计，年度范围取筛选结果。
 */

/** 推导目录树：门类顺序、年度与合计条数全部来自三份清单 */
export function deriveAppraisalTree(
  expiration: ExpirationItem[],
  retention: AppraisalTaskItem[],
  security: AppraisalTaskItem[],
): ArchiveAppraisalTreeNode[] {
  const names = [
    ...new Set(
      [...expiration, ...retention, ...security].map((item) => item.folderName),
    ),
  ];
  return names.map((name) => ({
    name,
    years: [
      ...new Set(
        expiration
          .filter((item) => item.folderName === name)
          .map((item) => item.year),
      ),
    ]
      .sort((a, b) => b - a)
      .map((year) => `${year}年`),
    count: [...expiration, ...retention, ...security].filter(
      (item) => item.folderName === name,
    ).length,
  }));
}

/** 推导任务状态计数签：全量与四种状态，顺序固定 */
export function deriveTaskStatusPills(
  tasks: AppraisalTaskItem[],
): AppraisalStatusPill[] {
  const statuses: AppraisalTaskItem['status'][] = [
    '待鉴定',
    '审批中',
    '已通过',
    '被驳回',
  ];
  return [
    { label: '全量', count: tasks.length },
    ...statuses.map((status) => ({
      label: status,
      count: tasks.filter((task) => task.status === status).length,
    })),
  ];
}

/** 保管到期筛选后汇总 */
export function summarizeExpiration(
  filtered: ExpirationItem[],
  totalCount: number,
  selectedCount: number,
): ExpirationAppraisalSummary {
  const years = filtered.map((item) => item.year).sort((a, b) => a - b);
  return {
    filteredCount: filtered.length,
    totalCount,
    pendingCount: filtered.filter((item) => item.status === '待鉴定').length,
    extendedCount: filtered.filter((item) => item.status === '已延期').length,
    destroyCount: filtered.filter((item) => item.status === '待销毁').length,
    classifiedCount: filtered.filter(
      (item) => item.securityLevel === '秘密' || item.securityLevel === '机密',
    ).length,
    selectedCount,
    earliestYear: years.length ? `${years[0]}年` : '—',
    latestYear: years.length ? `${years[years.length - 1]}年` : '—',
  };
}

/** 保管 / 密级鉴定筛选后汇总（两页签共用口径） */
export function summarizeAppraisalTasks(
  filtered: AppraisalTaskItem[],
  totalCount: number,
): TaskAppraisalSummary {
  const times = filtered.map((item) => item.applyTime).filter(Boolean).sort();
  return {
    filteredCount: filtered.length,
    totalCount,
    pendingCount: filtered.filter((item) => item.status === '待鉴定').length,
    reviewingCount: filtered.filter((item) => item.status === '审批中').length,
    approvedCount: filtered.filter((item) => item.status === '已通过').length,
    rejectedCount: filtered.filter((item) => item.status === '被驳回').length,
    applicantCount: new Set(filtered.map((item) => item.applicant)).size,
    earliestTime: times[0] ?? '—',
    latestTime: times[times.length - 1] ?? '—',
  };
}
