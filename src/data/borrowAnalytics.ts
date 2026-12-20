import type {
  ArchiveBorrowRecord,
  ArchiveCatalogRecord,
  BorrowCategoryShare,
  BorrowDailyTrendPoint,
  BorrowMonthlyTrendPoint,
  BorrowPurposeShare,
  BorrowStatsSummary,
  MyBorrowFilter,
  MyBorrowFilterOptions,
  MyBorrowListItem,
  MyBorrowLists,
  MyBorrowSummary,
} from '../types/archive';

/**
 * 借阅统计数据驱动：借阅统计页的四张 KPI 卡、利用走势、门类分布、
 * 借阅目的构成全部由借阅记录推导，不再手写。
 * 口径：
 * - 统计基准日 = 记录中最晚申请日（当前为 2026-11-05），近 7 日窗口为
 *   基准日前 6 天至基准日，窗口外无记录时当日借阅 / 归还量记为 0；
 * - 累计借阅利用总量 = 借阅记录总数（单）；
 * - 电子查阅利用占比 = 电子查阅单数 / 总数；纸质原件出库借阅占比 =
 *   纸质借阅单数 / 总数；其余为打印复制；
 * - 档案按期归还率 = 已归还 /（已归还 + 已逾期），已办结口径；
 * - 每日借阅量按申请日期统计，归还量按已归还记录的预计归还日期统计；
 * - 门类由档号中段映射：WS 文书档案、CW 财务与会计档案、KJ 科技与基建档案、
 *   YX / ZP 声像与照片档案，未列入映射的档号段归入其他门类档案；
 * - 借阅目的构成按目的分组，取单数前 4 项。
 * - 申请借阅单默认值：借阅时间 = 记录中最晚申请日；单号 =
 *   DAJY-<最晚申请日>-<当日单数 + 1，三位序号>；归还时间 = 借阅时间 +
 *   借阅期限（收藏页 30 天、借阅管理页 7 天）。
 * 注意：预计归还日期存在早于申请日期的脏数据，平均借阅周转周期无法由
 * 现有记录推导，本轮不再展示该指标，归还卡副文案改为已归还 / 逾期卷数。
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** 取 YYYY-MM-DD 的当日 0 点时间戳 */
function dayStart(date: string): number {
  return new Date(`${date}T00:00:00`).getTime();
}

/** 由 YYYY-MM-DD 生成 YYYY-MM-DD（+ offset 天） */
function addDays(date: string, offset: number): string {
  const d = new Date(dayStart(date) + offset * DAY_MS);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** 百分比保留 1 位小数 */
function toPct(part: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

/** 统计基准日：记录中最晚申请日；无记录时回落到工作台基准日 */
export function getBorrowStatsToday(records: ArchiveBorrowRecord[]): string {
  let latest = '';
  for (const item of records) {
    const date = item.applyTime.slice(0, 10);
    if (date > latest) latest = date;
  }
  return latest || '2026-11-04';
}

/** 下一单申请借阅单的默认值 */
export interface BorrowFormDefaults {
  borrowNo: string;
  borrowDate: string;
  returnDate: string;
}

/**
 * 下一单申请借阅单默认值：单号、借阅时间、归还时间由共享借阅记录推导。
 * 口径：借阅时间 = 最晚申请日（当前为 2026-11-05）；单号 =
 * DAJY-<最晚申请日>-<当日单数 + 1，三位序号>（当前为 DAJY-20261105-011）；
 * 归还时间 = 借阅时间 + 借阅期限天数。
 */
export function buildNextBorrowFormDefaults(
  records: ArchiveBorrowRecord[],
  loanDays: number,
): BorrowFormDefaults {
  const borrowDate = getBorrowStatsToday(records);
  const sameDayCount = records.filter(
    (item) => item.applyTime.slice(0, 10) === borrowDate,
  ).length;
  const seq = String(sameDayCount + 1).padStart(3, '0');
  return {
    borrowNo: `DAJY-${borrowDate.replace(/-/g, '')}-${seq}`,
    borrowDate,
    returnDate: addDays(borrowDate, loanDays),
  };
}

/** 生成四张 KPI 卡的汇总口径 */
export function buildBorrowStatsSummary(
  records: ArchiveBorrowRecord[],
): BorrowStatsSummary {
  const total = records.length;
  const today = getBorrowStatsToday(records);
  const windowStart = addDays(today, -6);
  const recent7DayCount = records.filter((item) => {
    const date = item.applyTime.slice(0, 10);
    return date >= windowStart && date <= today;
  }).length;
  const electronicCount = records.filter((item) => item.borrowType === '电子查阅').length;
  const paperCount = records.filter((item) => item.borrowType === '纸质借阅').length;
  const printCount = records.filter((item) => item.borrowType === '打印复制').length;
  const returnedCount = records.filter((item) => item.status === '已归还').length;
  const overdueCount = records.filter((item) => item.status === '已逾期').length;
  const finished = returnedCount + overdueCount;
  return {
    totalCount: total,
    recent7DayCount,
    electronicCount,
    electronicSharePct: toPct(electronicCount, total),
    paperCount,
    paperSharePct: toPct(paperCount, total),
    printCount,
    returnedCount,
    overdueCount,
    onTimeReturnRatePct: toPct(returnedCount, finished),
  };
}

/** 生成近 7 日利用走势（按日）：借阅按申请日，归还按已归还记录的预计归还日 */
export function buildBorrowDailyTrend(
  records: ArchiveBorrowRecord[],
): BorrowDailyTrendPoint[] {
  const today = getBorrowStatsToday(records);
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) days.push(addDays(today, -i));
  const borrowsByDate = new Map<string, number>();
  const returnsByDate = new Map<string, number>();
  for (const item of records) {
    const applyDate = item.applyTime.slice(0, 10);
    borrowsByDate.set(applyDate, (borrowsByDate.get(applyDate) || 0) + 1);
    if (item.status === '已归还') {
      const returnDate = item.expectedReturnTime.slice(0, 10);
      returnsByDate.set(returnDate, (returnsByDate.get(returnDate) || 0) + 1);
    }
  }
  const points = days.map((fullDate, index) => {
    const borrows = borrowsByDate.get(fullDate) || 0;
    const returns = returnsByDate.get(fullDate) || 0;
    const suffix = index === days.length - 1 ? ' (今日)' : index === days.length - 2 ? ' (昨日)' : '';
    return {
      date: fullDate.slice(5),
      fullDate,
      label: `${fullDate.slice(5)}${suffix}`,
      borrows,
      returns,
      max: 1,
    };
  });
  const max = Math.max(1, ...points.map((p) => Math.max(p.borrows, p.returns)));
  return points.map((p) => ({ ...p, max }));
}

/** 生成按月利用走势：借阅按申请月，归还按已归还记录的预计归还月 */
export function buildBorrowMonthlyTrend(
  records: ArchiveBorrowRecord[],
): BorrowMonthlyTrendPoint[] {
  const borrowsByMonth = new Map<string, number>();
  const returnsByMonth = new Map<string, number>();
  for (const item of records) {
    const month = item.applyTime.slice(0, 7);
    borrowsByMonth.set(month, (borrowsByMonth.get(month) || 0) + 1);
    if (item.status === '已归还') {
      const returnMonth = item.expectedReturnTime.slice(0, 7);
      returnsByMonth.set(returnMonth, (returnsByMonth.get(returnMonth) || 0) + 1);
    }
  }
  const months = [...new Set([...borrowsByMonth.keys(), ...returnsByMonth.keys()])].sort();
  const points = months.map((month) => ({
    month,
    label: `${month.slice(0, 4)}年${month.slice(5, 7)}月`,
    borrows: borrowsByMonth.get(month) || 0,
    returns: returnsByMonth.get(month) || 0,
    max: 1,
  }));
  const max = Math.max(1, ...points.map((p) => Math.max(p.borrows, p.returns)));
  return points.map((p) => ({ ...p, max }));
}

/** 门类展示顺序与颜色（与原页面四组一致，其他门类档案列在最后） */
const CATEGORY_DISPLAY: Array<{ label: string; color: string }> = [
  { label: '文书档案', color: 'bg-blue-500' },
  { label: '科技与基建档案', color: 'bg-indigo-500' },
  { label: '财务与会计档案', color: 'bg-emerald-500' },
  { label: '声像与照片档案', color: 'bg-amber-500' },
  { label: '其他门类档案', color: 'bg-slate-400' },
];

/** 档号中段到门类的映射，未列入的归入其他门类档案 */
const REF_CODE_CATEGORY: Record<string, string> = {
  WS: '文书档案',
  KJ: '科技与基建档案',
  CW: '财务与会计档案',
  YX: '声像与照片档案',
  ZP: '声像与照片档案',
};

/** 由档号中段取门类，如 JT-2026-WS-001-0089 -> 文书档案 */
export function categoryOf(refCode: string): string {
  const segment = refCode.split('-')[2];
  return REF_CODE_CATEGORY[segment] || '其他门类档案';
}

/** 生成借阅档案门类分布：卷数由记录统计，占比由卷数计算 */
export function buildBorrowCategoryShares(
  records: ArchiveBorrowRecord[],
): BorrowCategoryShare[] {
  const total = records.length;
  const counts = new Map<string, number>();
  for (const item of records) {
    const label = categoryOf(item.archiveRefCode);
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  return CATEGORY_DISPLAY.map(({ label, color }) => ({
    label,
    count: counts.get(label) || 0,
    pct: toPct(counts.get(label) || 0, total),
    color,
  }));
}

/** 生成借阅目的构成：按目的分组，取单数前 4 项 */
export function buildBorrowPurposeShares(
  records: ArchiveBorrowRecord[],
): BorrowPurposeShare[] {
  const total = records.length;
  const counts = new Map<string, number>();
  for (const item of records) {
    counts.set(item.purpose, (counts.get(item.purpose) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count, pct: toPct(count, total) }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, 4);
}

/**
 * 我的借阅数据驱动：待审批 / 借阅历史两栏由共享借阅记录与档案目录推导，
 * 不再手写。口径：
 * - 待审批栏 = 状态为待审批的记录；历史栏 = 已借出（未归还）、已归还、
 *   已逾期（超期）的记录，均按申请时间倒序；
 * - 已批准（已通过审批尚未出库）与已驳回（未发生借阅）不进入本页两栏，
 *   与原手写列表口径一致；
 * - 借阅类型：纸质借阅为实体档案，电子查阅 / 打印复制为电子档案；
 * - 电子文件权限：电子查阅为浏览、下载，纸质借阅为浏览，打印复制为下载、打印；
 * - 备注取审批意见，无审批意见时为 ---；
 * - 门类由档号中段映射（与借阅统计同一映射）；全宗号、保管期限、密级
 *   由档号关联档案目录记录取得，未关联到目录时分别记为 --- / 其他门类档案 /
 *   --- / ---。
 */

/** 借阅方式到本页借阅类型的映射 */
const BORROW_TYPE_DISPLAY: Record<ArchiveBorrowRecord['borrowType'], MyBorrowListItem['borrowType']> = {
  电子查阅: '电子档案',
  纸质借阅: '实体档案',
  打印复制: '电子档案',
};

/** 借阅方式到电子文件权限的映射 */
const BORROW_PERMISSION: Record<ArchiveBorrowRecord['borrowType'], string> = {
  电子查阅: '浏览、下载',
  纸质借阅: '浏览',
  打印复制: '下载、打印',
};

/** 共享借阅状态到本页展示状态的映射，未列入的状态不进入本页 */
const MY_BORROW_STATUS: Record<string, MyBorrowListItem['status']> = {
  待审批: '待审批',
  已借出: '未归还',
  已归还: '已归还',
  已逾期: '超期',
};

/** 生成我的借阅两栏列表 */
export function buildMyBorrowLists(
  records: ArchiveBorrowRecord[],
  catalogs: ArchiveCatalogRecord[],
): MyBorrowLists {
  const catalogByRefCode = new Map(catalogs.map((item) => [item.archiveRefCode, item]));
  const toItem = (record: ArchiveBorrowRecord): MyBorrowListItem => {
    const catalog = catalogByRefCode.get(record.archiveRefCode);
    return {
      id: record.id,
      status: MY_BORROW_STATUS[record.status],
      borrowNo: record.borrowNo,
      borrowUser: record.borrower,
      borrowType: BORROW_TYPE_DISPLAY[record.borrowType],
      borrowDept: record.dept,
      borrowDate: record.applyTime.slice(0, 10),
      returnDate: record.expectedReturnTime.slice(0, 10),
      purpose: record.purpose,
      remark: record.approveRemark ?? '---',
      permission: BORROW_PERMISSION[record.borrowType],
      archiveTitle: record.archiveTitle,
      archiveNo: record.archiveRefCode,
      fondsNo: catalog?.fondsNo ?? '---',
      category: categoryOf(record.archiveRefCode),
      retention: catalog?.retentionPeriod ?? '---',
      security: catalog?.securityLevel ?? '---',
    };
  };
  const byApplyTimeDesc = (a: MyBorrowListItem, b: MyBorrowListItem) =>
    b.borrowDate.localeCompare(a.borrowDate) || b.borrowNo.localeCompare(a.borrowNo);
  const pending = records
    .filter((item) => item.status === '待审批')
    .map(toItem)
    .sort(byApplyTimeDesc);
  const history = records
    .filter((item) => item.status === '已借出' || item.status === '已归还' || item.status === '已逾期')
    .map(toItem)
    .sort(byApplyTimeDesc);
  return { pending, history };
}

/**
 * 我的借阅筛选与汇总：选项、筛选、汇总全部由当前页签列表推导。
 * 口径：
 * - 选项只列当前页签实际出现的值，类型 / 状态按固定业务顺序、
 *   门类按借阅统计的门类展示顺序，未列入顺序的值排在最后；
 * - 关键字对单号 / 借阅人 / 题名 / 档号 / 目的做不区分大小写的包含匹配，
 *   高级检索借阅人 / 部门同为包含匹配，类型 / 状态 / 门类为精确匹配，
 *   全部条件同时满足（与）才保留；
 * - 汇总在筛选后列表上计算，借阅人 / 部门按名称去重，
 *   日期区间取筛选后借阅日期的最早 / 最晚，无结果时记为 ---。
 */

/** 我的借阅空筛选（全部不筛选） */
export const EMPTY_MY_BORROW_FILTER: MyBorrowFilter = {
  keyword: '',
  borrowType: '',
  status: '',
  category: '',
  borrower: '',
  dept: '',
};

/** 类型 / 状态选项的业务展示顺序 */
const MY_BORROW_TYPE_ORDER = ['电子档案', '实体档案'];
const MY_BORROW_STATUS_ORDER = ['待审批', '未归还', '已归还', '超期'];

/** 按给定顺序排列实际出现的值，未列入顺序的按名称排在最后 */
function orderPresent(values: string[], order: string[]): string[] {
  const present = [...new Set(values)];
  const rank = (value: string) => {
    const index = order.indexOf(value);
    return index === -1 ? order.length : index;
  };
  return present.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

/** 由当前页签列表推导筛选选项 */
export function buildMyBorrowFilterOptions(
  items: MyBorrowListItem[],
): MyBorrowFilterOptions {
  return {
    borrowTypes: orderPresent(items.map((item) => item.borrowType), MY_BORROW_TYPE_ORDER),
    statuses: orderPresent(items.map((item) => item.status), MY_BORROW_STATUS_ORDER),
    categories: orderPresent(
      items.map((item) => item.category),
      CATEGORY_DISPLAY.map((item) => item.label),
    ),
  };
}

/** 按筛选条件过滤我的借阅列表，条件之间为与 */
export function filterMyBorrows(
  items: MyBorrowListItem[],
  filter: MyBorrowFilter,
): MyBorrowListItem[] {
  const keyword = filter.keyword.trim().toLowerCase();
  const borrower = filter.borrower.trim().toLowerCase();
  const dept = filter.dept.trim().toLowerCase();
  return items.filter((item) => {
    if (filter.borrowType && item.borrowType !== filter.borrowType) return false;
    if (filter.status && item.status !== filter.status) return false;
    if (filter.category && item.category !== filter.category) return false;
    if (borrower && !item.borrowUser.toLowerCase().includes(borrower)) return false;
    if (dept && !item.borrowDept.toLowerCase().includes(dept)) return false;
    if (
      keyword &&
      ![item.borrowNo, item.borrowUser, item.archiveTitle, item.archiveNo, item.purpose]
        .some((field) => field.toLowerCase().includes(keyword))
    ) {
      return false;
    }
    return true;
  });
}

/** 筛选后汇总：单数构成、去重借阅人 / 部门、未归还 / 超期与日期区间 */
export function summarizeMyBorrows(
  filtered: MyBorrowListItem[],
  tabTotalCount: number,
): MyBorrowSummary {
  const dates = filtered.map((item) => item.borrowDate).sort();
  return {
    filteredCount: filtered.length,
    tabTotalCount,
    electronicCount: filtered.filter((item) => item.borrowType === '电子档案').length,
    physicalCount: filtered.filter((item) => item.borrowType === '实体档案').length,
    borrowerCount: new Set(filtered.map((item) => item.borrowUser)).size,
    deptCount: new Set(filtered.map((item) => item.borrowDept)).size,
    unreturnedCount: filtered.filter((item) => item.status === '未归还').length,
    overdueCount: filtered.filter((item) => item.status === '超期').length,
    earliestBorrowDate: dates[0] ?? '---',
    latestBorrowDate: dates[dates.length - 1] ?? '---',
  };
}
