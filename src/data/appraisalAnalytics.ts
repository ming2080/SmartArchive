import type { ArchiveAppraisalRecord } from '../types/archive';
import type {
  PendingApprovalItem,
  ApprovalHistoryItem,
} from '../views/AppraisalApprovalView';

/**
 * 鉴定审批数据驱动：待我审批与审批历史两栏由共享鉴定记录推导，不再手写。
 * 口径：
 * - 待我审批 = 鉴定记录中状态为 待鉴定 / 审核中 的记录，按鉴定时间倒序、
 *   批次号倒序排列，共 10 条（原手写列表 15 条，差额为实际未完结的鉴定
 *   记录只有 10 条，不虚构补数）；
 * - 审批历史 = 鉴定记录中状态为 已完成 / 已归档 的记录，按鉴定时间倒序、
 *   批次号倒序取前 15 条，与原手写列表 15 条一致；
 * - 鉴定类型映射：到期销毁鉴定 -> 保管鉴定；划密鉴定、开放鉴定 -> 密级鉴定
 *   （开放鉴定属密级公开范畴的鉴定，本页类型只有 保管鉴定 / 密级鉴定 两档）；
 * - 鉴定结果由鉴定结论直接取用：准予销毁记为 销毁档案，其余结论（延期保管、
 *   解密公开、评审中）原文呈现，不补写具体的保管期限或密级升降前后值；
 * - 理由取鉴定记录的备注原文；申请人取发起人；申请时间取鉴定时间（只取到分钟）；
 * - 审批历史的审批时间取鉴定时间（记录只含一个时间，不补写）；审批结果记为
 *   同意（已完成 / 已归档的鉴定结论即为通过的审批结果，原始记录无不同意项，不虚构）。
 */

/** 鉴定类型到本页类型两档的映射 */
const APPROVAL_TYPE: Record<
  ArchiveAppraisalRecord['appraisalType'],
  PendingApprovalItem['type']
> = {
  到期销毁鉴定: '保管鉴定',
  划密鉴定: '密级鉴定',
  开放鉴定: '密级鉴定',
};

/** 鉴定结论到本页鉴定结果的映射 */
const APPROVAL_RESULT: Record<
  ArchiveAppraisalRecord['conclusion'],
  string
> = {
  准予销毁: '销毁档案',
  延期保管: '延期保管',
  解密公开: '解密公开',
  评审中: '评审中',
};

/** 审批历史保留条数，与原手写列表一致 */
const HISTORY_COUNT = 15;

/** 按鉴定时间倒序、批次号倒序排列 */
function sortByAppraisalTimeDesc(
  records: ArchiveAppraisalRecord[],
): ArchiveAppraisalRecord[] {
  return [...records].sort(
    (a, b) =>
      b.appraisalTime.localeCompare(a.appraisalTime) ||
      b.batchNo.localeCompare(a.batchNo),
  );
}

/** 生成待我审批列表：未完结的鉴定记录 */
export function buildPendingApprovals(
  records: ArchiveAppraisalRecord[],
): PendingApprovalItem[] {
  return sortByAppraisalTimeDesc(
    records.filter((r) => r.status === '待鉴定' || r.status === '审核中'),
  ).map((item) => ({
    id: `appr-${item.id}`,
    status: '鉴定审批中',
    type: APPROVAL_TYPE[item.appraisalType],
    applicant: item.initiator,
    result: APPROVAL_RESULT[item.conclusion],
    reason: item.notes,
    applyTime: item.appraisalTime.slice(0, 16),
  }));
}

/** 生成审批历史列表：已完结的鉴定记录，取最近 15 条 */
export function buildApprovalHistory(
  records: ArchiveAppraisalRecord[],
): ApprovalHistoryItem[] {
  return sortByAppraisalTimeDesc(
    records.filter((r) => r.status === '已完成' || r.status === '已归档'),
  )
    .slice(0, HISTORY_COUNT)
    .map((item) => ({
      id: `appr-${item.id}`,
      status: '已处理审批',
      type: APPROVAL_TYPE[item.appraisalType],
      applicant: item.initiator,
      result: APPROVAL_RESULT[item.conclusion],
      reason: item.notes,
      applyTime: item.appraisalTime.slice(0, 16),
      approveTime: item.appraisalTime.slice(0, 16),
      approveResult: '同意',
    }));
}
