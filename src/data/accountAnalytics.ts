import type {
  ArchiveAppraisalRecord,
  ArchiveBorrowRecord,
  ArchiveCatalogRecord,
  PersonalTask,
  PersonalTaskSummary,
} from '../types/archive';

/**
 * 我的页面数据驱动：待办与处理履历、待办数、经手核准数由共享借阅记录
 * 与鉴定记录推导，不再手写。口径：
 * - 任务来源 1：借阅记录——待审批为借阅审签（待我审核），已逾期为借阅归还
 *   （待我审核），已借出为借阅归还（处理中），已归还为借阅归还（已完成）；
 *   已批准（尚未出库）与已驳回（未发生借阅）不进入本页；
 * - 任务来源 2：到期销毁鉴定记录——待鉴定为到期销毁（待我审核），审核中为
 *   到期销毁（处理中），已完成 / 已归档为到期销毁（已完成）；划密鉴定与
 *   开放鉴定不由本页经手，不进入本页；
 * - 任务事项名称：借阅审签为复核【题名】借阅密级，借阅归还为核验【题名】
 *   调阅到期归还注销（已借出为跟进【题名】借阅到期归还），到期销毁为
 *   签发【全宗到期档案（N 卷）】鉴定委员会最终意见；
 * - 提交时间：借阅取申请时间，鉴定取鉴定时间；办理期限：借阅归还取预计
 *   归还日期 17:00，借阅审签取申请日次日 17:00，鉴定取鉴定日次日 12:00；
 * - 密级：借阅由档号关联档案目录记录取得，未关联到记为 ---；鉴定记录未含
 *   密级，记为 ---；
 * - 任务单号：MY-提交日期-同日序号（按提交时间倒序编排）；
 * - 列表取提交时间倒序前 12 项，与原手写列表 12 项一致；
 * - 待办审批事项 = 状态为待我审核 / 处理中的任务数；
 * - 经手核准借阅 = 已批准 / 已借出 / 已归还 / 已逾期借阅单数之和。
 * 注意：预计归还日期存在早于申请日期的脏数据（借阅统计已注明），本页
 * 办理期限直接取预计归还日期，不另行修正。
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** 列表展示条数，与原手写列表一致 */
const TASK_COUNT = 12;

/** 由 YYYY-MM-DD 生成 YYYY-MM-DD（+ offset 天） */
function addDays(date: string, offset: number): string {
  const d = new Date(new Date(`${date}T00:00:00`).getTime() + offset * DAY_MS);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** 借阅状态到本页任务类型与进度的映射，未列入的状态不进入本页 */
const BORROW_TASK_MAP: Record<
  string,
  { taskType: string; status: string }
> = {
  待审批: { taskType: '借阅审签', status: '待我审核' },
  已逾期: { taskType: '借阅归还', status: '待我审核' },
  已借出: { taskType: '借阅归还', status: '处理中' },
  已归还: { taskType: '借阅归还', status: '已完成' },
};

/** 鉴定状态到本页任务进度的映射，仅到期销毁鉴定进入本页 */
const APPRAISAL_STATUS: Record<string, string> = {
  待鉴定: '待我审核',
  审核中: '处理中',
  已完成: '已完成',
  已归档: '已完成',
};

interface RawTask {
  id: string;
  taskName: string;
  taskType: string;
  submitTime: string;
  deadline: string;
  securityLevel: string;
  status: string;
}

/** 生成我的待办与处理履历：提交时间倒序前 12 项 */
export function buildMyPersonalTasks(
  borrows: ArchiveBorrowRecord[],
  appraisals: ArchiveAppraisalRecord[],
  catalogs: ArchiveCatalogRecord[],
): PersonalTask[] {
  const catalogByRefCode = new Map(
    catalogs.map((item) => [item.archiveRefCode, item]),
  );
  const raw: RawTask[] = [];

  for (const record of borrows) {
    const mapped = BORROW_TASK_MAP[record.status];
    if (!mapped) continue;
    const catalog = catalogByRefCode.get(record.archiveRefCode);
    const taskName =
      mapped.taskType === '借阅审签'
        ? `复核【${record.archiveTitle}】借阅密级`
        : record.status === '已借出'
          ? `跟进【${record.archiveTitle}】借阅到期归还`
          : `核验【${record.archiveTitle}】调阅到期归还注销`;
    const deadline =
      mapped.taskType === '借阅审签'
        ? `${addDays(record.applyTime.slice(0, 10), 1)} 17:00:00`
        : `${record.expectedReturnTime.slice(0, 10)} 17:00:00`;
    raw.push({
      id: `task-borrow-${record.id}`,
      taskName,
      taskType: mapped.taskType,
      submitTime: record.applyTime,
      deadline,
      securityLevel: catalog?.securityLevel ?? '---',
      status: mapped.status,
    });
  }

  for (const record of appraisals) {
    if (record.appraisalType !== '到期销毁鉴定') continue;
    const status = APPRAISAL_STATUS[record.status];
    if (!status) continue;
    raw.push({
      id: `task-appraisal-${record.id}`,
      taskName: `签发【${record.fondsName}到期档案（${record.expiredCount}卷）】鉴定委员会最终意见`,
      taskType: '到期销毁',
      submitTime: record.appraisalTime,
      deadline: `${addDays(record.appraisalTime.slice(0, 10), 1)} 12:00:00`,
      securityLevel: '---',
      status,
    });
  }

  raw.sort(
    (a, b) =>
      b.submitTime.localeCompare(a.submitTime) ||
      a.taskName.localeCompare(b.taskName),
  );

  const sliced = raw.slice(0, TASK_COUNT);
  const seqByDate = new Map<string, number>();
  return sliced.map((item) => {
    const date = item.submitTime.slice(0, 10).replaceAll('-', '');
    const seq = (seqByDate.get(date) || 0) + 1;
    seqByDate.set(date, seq);
    return {
      ...item,
      taskNo: `MY-${date}-${String(seq).padStart(2, '0')}`,
    };
  });
}

/** 待办审批事项：状态为待我审核 / 处理中的任务数 */
export function countActionableTasks(tasks: PersonalTask[]): number {
  return tasks.filter(
    (item) => item.status === '待我审核' || item.status === '处理中',
  ).length;
}

/** 经手核准借阅：已批准 / 已借出 / 已归还 / 已逾期借阅单数之和 */
export function countApprovedBorrows(records: ArchiveBorrowRecord[]): number {
  return records.filter(
    (item) =>
      item.status === '已批准' ||
      item.status === '已借出' ||
      item.status === '已归还' ||
      item.status === '已逾期',
  ).length;
}

/** 筛选下拉选项：由任务数据去重推导，首项为全部 */
function buildFilterOptions(values: string[], allLabel: string): string[] {
  return [allLabel, ...Array.from(new Set(values))];
}

/** 事项类型筛选选项（全部类型 + 数据中出现的类型） */
export function buildTaskTypeOptions(tasks: PersonalTask[]): string[] {
  return buildFilterOptions(tasks.map((item) => item.taskType), '全部类型');
}

/** 当前进度筛选选项（全部进度 + 数据中出现的进度） */
export function buildTaskStatusOptions(tasks: PersonalTask[]): string[] {
  return buildFilterOptions(tasks.map((item) => item.status), '全部进度');
}

/** 按事项类型、当前进度与关键字（任务单号 / 事项名称）筛选待办 */
export function filterPersonalTasks(
  tasks: PersonalTask[],
  taskType: string,
  status: string,
  keyword: string,
): PersonalTask[] {
  const kw = keyword.trim();
  return tasks.filter(
    (item) =>
      (taskType === '全部类型' || item.taskType === taskType) &&
      (status === '全部进度' || item.status === status) &&
      (!kw || item.taskNo.includes(kw) || item.taskName.includes(kw)),
  );
}

/** 筛选后汇总：总数、待处理数与已完成数随筛选联动 */
export function summarizePersonalTasks(
  tasks: PersonalTask[],
): PersonalTaskSummary {
  return {
    total: tasks.length,
    actionable: countActionableTasks(tasks),
    completed: tasks.filter((item) => item.status === '已完成').length,
  };
}
