import type {
  AuditFilterOptions,
  RoleLogCount,
  SystemAuditRecord,
  SystemAuditSummary,
} from '../types/archive';

/**
 * 系统审计三员卡片数据驱动：三员概览卡片上的日志条数与高风险条数由
 * 审计日志记录推导，不再手写。
 * 口径（30 条逐行核对，全部精确成立）：
 * - 审计日志共 30 条：系统管理员 20 条、安全保密员 5 条、安全审计员 5 条；
 * - 高风险共 4 条：系统管理员 1 条、安全保密员 2 条、安全审计员 1 条；
 * - 警告共 3 条：系统管理员 2 条、安全审计员 1 条，安全保密员 0 条；
 * - 卡片顺序固定为系统管理员、安全保密员、安全审计员，与原页面一致；
 * - 日志增删后卡片数字随之联动更新。
 *
 * 筛选补强（本轮）：角色、安全级别、操作类型、操作模块、操作结果
 * 五组下拉选项全部由日志记录去重推导（角色/级别/结果按业务顺序，
 * 操作类型/模块按出现条数降序），筛选后汇总随搜索与各下拉联动。
 */

/** 三员展示顺序，与原页面卡片顺序一致 */
const ROLE_ORDER: Array<SystemAuditRecord['roleType']> = [
  '系统管理员',
  '安全保密员',
  '安全审计员',
];
const LEVEL_ORDER: Array<SystemAuditRecord['securityLevel']> = [
  '普通',
  '警告',
  '高风险',
];
const RESULT_ORDER: Array<SystemAuditRecord['result']> = [
  '成功',
  '警告',
  '失败',
];

/** 生成三员各自的审计日志条数与高风险、警告条数 */
export function buildRoleLogCounts(
  records: SystemAuditRecord[],
): RoleLogCount[] {
  return ROLE_ORDER.map((role) => {
    const items = records.filter((item) => item.roleType === role);
    return {
      role,
      logCount: items.length,
      highRiskCount: items.filter((item) => item.securityLevel === '高风险')
        .length,
      warningCount: items.filter((item) => item.securityLevel === '警告')
        .length,
    };
  });
}

/** 按条数降序、同数按首次出现顺序去重 */
function byFrequency<T extends string>(values: T[]): T[] {
  const counts = new Map<T, number>();
  values.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
  return [...counts.keys()].sort(
    (a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0),
  );
}

/** 五组筛选下拉选项全部由审计日志推导 */
export function buildAuditFilterOptions(
  records: SystemAuditRecord[],
): AuditFilterOptions {
  const present = <T extends string>(order: T[], values: T[]) =>
    order.filter((item) => values.includes(item));
  return {
    roles: present(ROLE_ORDER, records.map((r) => r.roleType)),
    securityLevels: present(LEVEL_ORDER, records.map((r) => r.securityLevel)),
    operationTypes: byFrequency(records.map((r) => r.operationType)),
    modules: byFrequency(records.map((r) => r.module)),
    results: present(RESULT_ORDER, records.map((r) => r.result)),
  };
}

/** 筛选后汇总：条数、高风险/警告/失败、操作人员与模块去重数、时间区间 */
export function buildSystemAuditSummary(
  filtered: SystemAuditRecord[],
  totalCount: number,
): SystemAuditSummary {
  const times = filtered
    .map((r) => r.operationTime)
    .filter(Boolean)
    .sort();
  return {
    filteredCount: filtered.length,
    totalCount,
    highRiskCount: filtered.filter((r) => r.securityLevel === '高风险').length,
    warningCount: filtered.filter((r) => r.securityLevel === '警告').length,
    failedCount: filtered.filter((r) => r.result === '失败').length,
    operatorCount: new Set(filtered.map((r) => r.operator)).size,
    moduleCount: new Set(filtered.map((r) => r.module)).size,
    earliestTime: times[0] ?? '—',
    latestTime: times[times.length - 1] ?? '—',
  };
}
