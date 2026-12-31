import type {
  DashboardAnnouncement,
  DashboardBorrowTrendPoint,
  DashboardAnnouncementSummary,
  DashboardCategoryShare,
  DashboardCategorySummary,
  DashboardKpiItem,
  DashboardReturnReminder,
  DashboardReturnReminderSummary,
  DashboardReturnReminderWithStatus,
  DashboardTodoFilterOption,
  DashboardTodoItem,
  DashboardTrendAxis,
  DashboardTrendSummary,
  ReturnReminderStatus,
} from '../types/archive';

/**
 * 工作台数据驱动：归还提醒状态与档案类型占比由数据生成。
 * 演示基准日与顶部横幅、借阅趋势口径一致（截至 11-04）。
 */
export const DASHBOARD_TODAY = '2026-11-04';

/** 基准日短日期（MM-DD），由 DASHBOARD_TODAY 推导，不手写 */
export const DASHBOARD_TODAY_SHORT = DASHBOARD_TODAY.slice(5);

/** 借阅趋势坐标轴步长：刻度按 25 递进 */
const TREND_AXIS_STEP = 25;

/**
 * 生成借阅趋势坐标轴：上限由趋势数据最大值向上取整到步长倍数，
 * 刻度线取上限、三分之二、三分之一，不再手写 75 / 50 / 25。
 */
export function buildTrendAxis(
  points: DashboardBorrowTrendPoint[],
): DashboardTrendAxis {
  const peak = points.reduce(
    (max, item) => Math.max(max, item.borrow, item.returnItem),
    0,
  );
  const axisMax = Math.max(
    TREND_AXIS_STEP,
    Math.ceil(peak / TREND_AXIS_STEP) * TREND_AXIS_STEP,
  );
  return {
    max: axisMax,
    guides: [
      axisMax,
      Math.round((axisMax * 2) / 3),
      Math.round(axisMax / 3),
    ],
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** 按日期（YYYY-MM-DD）计算天数差：to - from */
function daysBetween(from: string, to: string): number {
  const a = new Date(`${from}T00:00:00`).getTime();
  const b = new Date(`${to}T00:00:00`).getTime();
  return Math.round((b - a) / DAY_MS);
}

/** 由应还日期相对基准日推导提醒状态：今日到期 / 剩余N天 / 已逾期N天 */
export function getReturnReminderStatus(
  returnDate: string,
  today: string = DASHBOARD_TODAY,
): ReturnReminderStatus {
  const diff = daysBetween(today, returnDate);
  if (diff === 0) return { kind: 'today', label: '今日到期', daysLeft: 0 };
  if (diff > 0) return { kind: 'upcoming', label: `剩余${diff}天`, daysLeft: diff };
  return { kind: 'overdue', label: `已逾期${-diff}天`, daysLeft: diff };
}

/** 归还提醒原始记录：状态不写死，由应还日期推导 */
const returnReminderSources: DashboardReturnReminder[] = [
  { id: 'rr-1', title: '《市中心水厂智能化改造工程CAD施工图纸》', borrower: '张建国', dept: '水务质检科', returnDate: '2026-11-03' },
  { id: 'rr-2', title: '《2026年全域水污染防治攻坚战现场督查卷宗》', borrower: '李博文', dept: '生态执法队', returnDate: '2026-11-04' },
  { id: 'rr-3', title: '《新建市民文化艺术中心地下停车楼消防合格证》', borrower: '王志强', dept: '消防救援支队', returnDate: '2026-11-05' },
  { id: 'rr-4', title: '《市招商引资重点汽车产业园投资合作协议》', borrower: '赵光远', dept: '经合局招商组', returnDate: '2026-11-01' },
];

/** 生成带状态的归还提醒，按应还日期升序（最紧急的在前） */
export function buildReturnReminders(
  today: string = DASHBOARD_TODAY,
): DashboardReturnReminderWithStatus[] {
  return returnReminderSources
    .map((item) => ({ ...item, status: getReturnReminderStatus(item.returnDate, today) }))
    .sort((a, b) => a.returnDate.localeCompare(b.returnDate));
}

/** 档案类型原始馆藏量（卷）：占比由馆藏量计算，不再手写百分比 */
const categoryCounts: Array<{ name: string; count: number; color: string; barColor: string }> = [
  { name: '文书档案', count: 3268, color: 'bg-blue-500', barColor: '#3b82f6' },
  { name: '照片档案', count: 2575, color: 'bg-emerald-500', barColor: '#10b981' },
  { name: '产品科技档案', count: 1687, color: 'bg-indigo-500', barColor: '#6366f1' },
  { name: '实物档案', count: 1243, color: 'bg-amber-500', barColor: '#f59e0b' },
  { name: '会计档案', count: 1226, color: 'bg-purple-500', barColor: '#a855f7' },
];

/** 生成档案类型占比：百分比由馆藏量计算得出 */
export function buildCategoryShares(): DashboardCategoryShare[] {
  const total = categoryCounts.reduce((sum, item) => sum + item.count, 0);
  return categoryCounts.map((item) => {
    const value = (item.count / total) * 100;
    return {
      ...item,
      value: Math.round(value * 100) / 100,
      pct: `${value.toFixed(2)}%`,
    };
  });
}

/** 借阅趋势原始数据：近 7 日每日借阅与归还量（截至基准日 11-04） */
const borrowTrendSources: DashboardBorrowTrendPoint[] = [
  { date: '10-29', borrow: 38, returnItem: 42 },
  { date: '10-30', borrow: 45, returnItem: 38 },
  { date: '10-31', borrow: 18, returnItem: 12 },
  { date: '11-01', borrow: 22, returnItem: 28 },
  { date: '11-02', borrow: 38, returnItem: 32 },
  { date: '11-03', borrow: 52, returnItem: 48 },
  { date: '11-04', borrow: 29, returnItem: 31 }, // 今日截止
];

/** 本周趋势：近 7 日原始数据 */
export function buildWeekBorrowTrend(): DashboardBorrowTrendPoint[] {
  return [...borrowTrendSources];
}

/** 本月趋势：由周数据筛选当月 1 日至今，不再手写重复抄写 */
export function buildMonthBorrowTrend(
  today: string = DASHBOARD_TODAY,
): DashboardBorrowTrendPoint[] {
  const monthStart = today.slice(5, 7) + '-01';
  return borrowTrendSources.filter((item) => item.date >= monthStart);
}

/** 公告原始记录：“新”标记不手写，由发布日期相对基准日推导 */
const announcementSources: Array<Omit<DashboardAnnouncement, 'isNew'>> = [
  { id: 'an-1', tag: '系统维护', title: '关于全国政企数字档案管理系统服务器例行安全维保的通知', date: '2026-11-03' },
  { id: 'an-2', tag: '标准更新', title: '关于全面贯彻执行国家档案局《电子档案四性检测指南》的通知', date: '2026-11-02' },
  { id: 'an-3', tag: '业务通告', title: '关于开展2026年第三季度全市全宗档案归档移交核查的通知', date: '2026-11-05' },
  { id: 'an-4', tag: '培训通知', title: '关于举办全市各单位档案三员保密管理与RFID智慧馆库培训的通知', date: '2026-11-05' },
];

/** 生成公告列表：基准日前 2 天内发布（含当日）标为“新”，未来日期不标新 */
export function buildAnnouncements(
  today: string = DASHBOARD_TODAY,
): DashboardAnnouncement[] {
  return announcementSources.map((item) => {
    const diff = daysBetween(item.date, today);
    return { ...item, isNew: diff >= 0 && diff <= 2 };
  });
}

/** 待办事项原始记录：短日期不手写，由待办时间推导 */
const todoItemSources: Array<Omit<DashboardTodoItem, 'shortDate'>> = [
  {
    id: 'td-1',
    type: 'borrow',
    title: '张建国 申请借阅《市数字化智能交通三期工程竣工验收报告》，请及时处理！',
    time: '2026-11-03 16:45',
    priority: '高优先级',
    user: '张建国 (审计局)',
  },
  {
    id: 'td-2',
    type: 'appraisal',
    title: '《2006年度局机关财政零星报销单据卷宗》待鉴定到期处置，请及时处理！',
    time: '2026-11-03 14:20',
    priority: '中优先级',
    user: '鉴定委员会',
  },
  {
    id: 'td-3',
    type: 'borrow',
    title: '您的借阅申请《2026年第三季度全市国资运营财务决算表》已通过，请及时查询！',
    time: '2026-11-02 11:15',
    priority: '已核准',
    user: '系统自动化',
  },
  {
    id: 'td-4',
    type: 'borrow',
    title: '您的借阅申请《东部新区绿色生态示范区建设规划许可批复正本》已通过，请及时查询！',
    time: '2026-11-01 09:30',
    priority: '已核准',
    user: '系统自动化',
  },
];

/** 生成待办事项：短日期由待办时间截取（MM-DD） */
export function buildTodoItems(): DashboardTodoItem[] {
  return todoItemSources.map((item) => ({
    ...item,
    shortDate: item.time.slice(5, 10),
  }));
}

/** 工作台 KPI 原始记录：数量与涨跌幅存数值，展示串由构建函数推导 */
interface DashboardKpiSource {
  key: DashboardKpiItem['key'];
  title: string;
  countValue: number;
  unit: string;
  changeRate: number; // 较上月涨跌幅（%），如 12.4 / -5
  desc: string;
  color: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
}

/** 本月文件收集涉及的业务系统：说明中的系统数由清单长度推导 */
const collectSourceSystems = ['OA', 'ERP', '财务', '人事', '项目', '合同', '资产'];

const dashboardKpiSources: DashboardKpiSource[] = [
  {
    key: 'collect',
    title: '本月文件收集',
    countValue: 1842,
    unit: '件',
    changeRate: 12.4,
    desc: `涉及${collectSourceSystems[0]}、${collectSourceSystems[1]}等${collectSourceSystems.length}大业务系统`,
    color: 'from-blue-500 to-indigo-600',
    textColor: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-950/60',
    borderColor: 'border-blue-200 dark:border-blue-900/60',
  },
  {
    key: 'organize',
    title: '本月收集整编',
    countValue: 1620,
    unit: '卷',
    changeRate: 8.1,
    desc: '元数据完备率 99.8%',
    color: 'from-cyan-500 to-blue-600',
    textColor: 'text-cyan-600 dark:text-cyan-400',
    bgColor: 'bg-cyan-50 dark:bg-cyan-950/60',
    borderColor: 'border-cyan-200 dark:border-cyan-900/60',
  },
  {
    key: 'inbound',
    title: '本月档案入库',
    countValue: 1510,
    unit: '卷',
    changeRate: 15.2,
    desc: '智慧馆库RFID自动定位排架',
    color: 'from-emerald-500 to-teal-600',
    textColor: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/60',
    borderColor: 'border-emerald-200 dark:border-emerald-900/60',
  },
  {
    key: 'destroy',
    title: '本月销毁档案',
    countValue: 240,
    unit: '卷',
    changeRate: -5,
    desc: '合规出库双人擦除完结',
    color: 'from-amber-500 to-orange-600',
    textColor: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-950/60',
    borderColor: 'border-amber-200 dark:border-amber-900/60',
  },
];

/** 生成工作台 KPI：数量千分位与涨跌幅标签（含正负号、1 位小数）由原始数值推导 */
export function buildDashboardKpis(): DashboardKpiItem[] {
  return dashboardKpiSources.map(({ countValue, changeRate, ...rest }) => ({
    ...rest,
    count: countValue.toLocaleString('en-US'),
    change: `${changeRate >= 0 ? '+' : ''}${changeRate.toFixed(1)}% 较上月`,
  }));
}

/** 待办筛选页签定义：顺序固定，条数由待办清单按类型推导 */
const todoFilterDefs: Array<Omit<DashboardTodoFilterOption, 'count'>> = [
  { key: 'all', label: '全部待办' },
  { key: 'borrow', label: '借阅审批' },
  { key: 'appraisal', label: '鉴定处置' },
];

/** 生成待办筛选页签：全部为清单长度，其余按类型计数 */
export function buildTodoFilterOptions(
  items: DashboardTodoItem[],
): DashboardTodoFilterOption[] {
  return todoFilterDefs.map((def) => ({
    ...def,
    count:
      def.key === 'all'
        ? items.length
        : items.filter((item) => item.type === def.key).length,
  }));
}

/** 保留 1 位小数（日均、归还比共用） */
function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/** 生成借阅趋势汇总：合计、日均、净借出与峰值日均由当前趋势点推导 */
export function buildTrendSummary(
  points: DashboardBorrowTrendPoint[],
): DashboardTrendSummary {
  const totalBorrow = points.reduce((sum, item) => sum + item.borrow, 0);
  const totalReturn = points.reduce((sum, item) => sum + item.returnItem, 0);
  const peakBorrowPoint = points.reduce<DashboardBorrowTrendPoint | null>(
    (peak, item) => (peak === null || item.borrow > peak.borrow ? item : peak),
    null,
  );
  const peakReturnPoint = points.reduce<DashboardBorrowTrendPoint | null>(
    (peak, item) =>
      peak === null || item.returnItem > peak.returnItem ? item : peak,
    null,
  );
  const dayCount = points.length;
  return {
    dayCount,
    totalBorrow,
    totalReturn,
    netBorrow: totalBorrow - totalReturn,
    avgBorrowPerDay: dayCount ? round1(totalBorrow / dayCount) : 0,
    avgReturnPerDay: dayCount ? round1(totalReturn / dayCount) : 0,
    peakBorrowDate: peakBorrowPoint?.date ?? '',
    peakBorrow: peakBorrowPoint?.borrow ?? 0,
    peakReturnDate: peakReturnPoint?.date ?? '',
    peakReturn: peakReturnPoint?.returnItem ?? 0,
    returnRatePct: totalBorrow ? round1((totalReturn / totalBorrow) * 100) : 0,
  };
}

/** 生成归还提醒汇总：三类状态计数与借阅人/部门去重数由提醒清单推导 */
export function buildReturnReminderSummary(
  reminders: DashboardReturnReminderWithStatus[],
): DashboardReturnReminderSummary {
  return {
    totalCount: reminders.length,
    overdueCount: reminders.filter((item) => item.status.kind === 'overdue').length,
    todayCount: reminders.filter((item) => item.status.kind === 'today').length,
    upcomingCount: reminders.filter((item) => item.status.kind === 'upcoming').length,
    borrowerCount: new Set(reminders.map((item) => item.borrower)).size,
    deptCount: new Set(reminders.map((item) => item.dept)).size,
  };
}

/** 生成档案类型占比汇总：馆藏合计与最大门类由占比清单推导 */
export function buildCategorySummary(
  shares: DashboardCategoryShare[],
): DashboardCategorySummary {
  const top = shares.reduce<DashboardCategoryShare | null>(
    (peak, item) => (peak === null || item.count > peak.count ? item : peak),
    null,
  );
  return {
    totalCount: shares.reduce((sum, item) => sum + item.count, 0),
    categoryCount: shares.length,
    topName: top?.name ?? '',
    topPct: top?.pct ?? '0.00%',
  };
}

/** 生成公告汇总：新公告数、标签去重数与最新发布日期由公告清单推导 */
export function buildAnnouncementSummary(
  announcements: DashboardAnnouncement[],
): DashboardAnnouncementSummary {
  return {
    totalCount: announcements.length,
    newCount: announcements.filter((item) => item.isNew).length,
    tagCount: new Set(announcements.map((item) => item.tag)).size,
    latestDate: announcements.reduce(
      (latest, item) => (item.date > latest ? item.date : latest),
      '',
    ),
  };
}
