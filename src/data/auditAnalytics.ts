import type { RoleLogCount, SystemAuditRecord } from '../types/archive';

/**
 * 系统审计三员卡片数据驱动：三员概览卡片上的日志条数与高风险条数由
 * 审计日志记录推导，不再手写。
 * 口径（30 条逐行核对，全部精确成立）：
 * - 审计日志共 30 条：系统管理员 20 条、安全保密员 5 条、安全审计员 5 条；
 * - 高风险共 4 条：系统管理员 1 条、安全保密员 2 条、安全审计员 1 条；
 * - 警告共 3 条：系统管理员 2 条、安全审计员 1 条，安全保密员 0 条；
 * - 卡片顺序固定为系统管理员、安全保密员、安全审计员，与原页面一致；
 * - 日志增删后卡片数字随之联动更新。
 */

/** 三员展示顺序，与原页面卡片顺序一致 */
const ROLE_ORDER: Array<SystemAuditRecord['roleType']> = [
  '系统管理员',
  '安全保密员',
  '安全审计员',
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
