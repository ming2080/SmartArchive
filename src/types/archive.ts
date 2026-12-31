export type NavigationModule = 
  | 'dashboard'          // 工作台
  | 'archive_catalog'    // 条目检索
  | 'fulltext_catalog'   // 全文检索
  | 'archive_inflow'     // 档案收集
  | 'inflow_collect'     // 文件收集
  | 'inflow_organize'    // 收集整编
  | 'inflow_testing'     // 四性检测
  | 'four_testing'       // 档案管理 (主)
  | 'manage_archive'     // 档案管理 (子菜单 1)
  | 'archive_eval'       // 档案鉴定 (子菜单 2)
  | 'eval_approve'       // 鉴定审批 (子菜单 3)
  | 'archive_destroy'    // 档案销毁 (子菜单 4)
  | 'archive_research'   // 档案编研 (子菜单 5)
  | 'archive_borrow'     // 档案利用 (主)
  | 'borrow_records'     // 借阅档案 (子菜单 1)
  | 'borrow_approve'     // 借阅审批 (子菜单 2)
  | 'borrow_return'      // 归还管理 (子菜单 3)
  | 'borrow_stats'       // 借阅统计 (子菜单 4)
  | 'repository_manage'  // 库房管理 (主)
  | 'repo_manage'        // 库房管理 (子菜单 1)
  | 'repo_browse'        // 库房浏览 (子菜单 2)
  | 'repo_daily'         // 日常管理 (子菜单 3)
  | 'repo_stats'         // 库房统计 (子菜单 4)
  | 'archive_reports'    // 档案报表 (主)
  | 'report_stats'       // 档案统计 (子菜单 1)
  | 'report_annual'      // 档案年报 (子菜单 2)
  | 'archive_settings'   // 档案设置 (主)
  | 'setting_fonds'               // 全宗管理 (子菜单 1)
  | 'setting_archive_types'       // 档案类型管理 (子菜单 2)
  | 'setting_classification'      // 分类设置 (子菜单 3)
  | 'setting_catalog_tree'        // 目录树维护 (子菜单 4)
  | 'setting_retention_period'    // 保管期限 (子菜单 5)
  | 'setting_security_level'      // 密级 (子菜单 6)
  | 'setting_special_topics'      // 专题类型设置 (子菜单 7)
  | 'setting_metadata_rules'      // 著录项规则设置 (子菜单 8)
  | 'setting_default_permissions' // 默认数据权限 (子菜单 9)
  | 'setting_report_maintenance'  // 报表维护 (子菜单 10)
  | 'system_audit'       // 系统审计
  | 'my_account'         // 我的 (主)
  | 'my_favorites'       // 我的收藏 (子菜单 1)
  | 'my_borrows';        // 我的借阅 (子菜单 2)

// 1. 归档接收 (Archive Inflow)
export interface ArchiveInflowRecord {
  id: string;
  archiveNo: string;       // 归档编号
  title: string;           // 文件标题
  sourceSystem: string;    // 来源系统
  category: string;        // 档案门类
  dept: string;            // 移交部门
  transferor: string;      // 移交人
  time: string;            // 归档时间 (YYYY-MM-DD HH:mm:ss)
  metadataStatus: string;  // 元数据状态
  fourTestingResult: string; // 四性检测
  fileFormat: string;
  fileSize: string;
  summary: string;
}

// 2. 四性检测 (Four Testing Integrity)
export interface FourTestingRecord {
  id: string;
  checkNo: string;         // 检测单号
  archiveName: string;     // 档案名称
  fondsName: string;       // 全宗名称
  authenticity: '通过' | '复核' | '未验证'; // 真实性检测
  integrity: '完整' | '缺失附件' | '校验中'; // 完整性检测
  usability: '规范(OFD)' | '规范(PDF)' | '格式风险'; // 可用性检测
  security: '加密无毒' | '安全警告' | '扫描中'; // 安全性检测
  checkTime: string;       // 检测时间
  inspector: string;       // 检测人/系统
  conclusion: '合格' | '整改中' | '不合格'; // 检测结论
  detailMetrics: {
    authenticityScore: number;
    integrityScore: number;
    usabilityScore: number;
    securityScore: number;
    hashSignature: string;
  };
}

// 3. 档案检索与目录 (Archive Catalog)
export interface ArchiveCatalogRecord {
  id: string;
  archiveRefCode: string;  // 档号
  title: string;           // 题名
  fondsNo: string;         // 全宗号
  classNo: string;         // 分类号
  author: string;          // 责任者
  creationTime: string;    // 形成时间
  retentionPeriod: '永久' | '30年' | '10年'; // 保管期限
  securityLevel: '公开' | '内部' | '秘密' | '机密'; // 密级
  carrierType: '电子文件' | '纸质副本' | '音视频'; // 载体类型
  pageCount: number;
  keywords: string[];
  summary: string;
}

// 4. 档案借阅 (Archive Borrowing)
export interface ArchiveBorrowRecord {
  id: string;
  borrowNo: string;        // 借阅单号
  archiveRefCode: string;  // 借阅档号
  archiveTitle: string;    // 档案题名
  borrower: string;        // 借阅人
  dept: string;            // 所属部门
  purpose: string;         // 借阅目的
  borrowType: '电子查阅' | '纸质借阅' | '打印复制'; // 借阅方式
  applyTime: string;       // 申请时间
  expectedReturnTime: string; // 预计归还时间
  status: '待审批' | '已批准' | '已借出' | '已归还' | '已驳回' | '已逾期'; // 审批状态
  approveRemark?: string;
}

// 5. 鉴定与销毁 (Archive Disposal & Appraisal)
export interface ArchiveAppraisalRecord {
  id: string;
  batchNo: string;         // 鉴定批次号
  expiredCount: number;    // 到期档案数量
  fondsName: string;       // 所属全宗
  appraisalType: '到期销毁鉴定' | '划密鉴定' | '开放鉴定'; // 鉴定类型
  conclusion: '延期保管' | '解密公开' | '准予销毁' | '评审中'; // 鉴定结论
  initiator: string;       // 发起人
  appraisalTime: string;   // 鉴定时间
  appraisalTeam: string;   // 鉴定小组
  status: '待鉴定' | '审核中' | '已完成' | '已归档'; // 状态
  notes: string;
}

// 6. 系统管理与审计 (System Audit Log)
export interface SystemAuditRecord {
  id: string;
  logNo: string;           // 日志编号
  operator: string;        // 操作人员
  roleType: '系统管理员' | '安全保密员' | '安全审计员'; // 角色类别
  operationType: '登录认证' | '借阅审批' | '四性检测' | '权限变更' | '档案导出' | '数据销毁'; // 操作类型
  module: string;          // 操作模块
  ipAddress: string;       // IP地址
  operationTime: string;   // 操作时间
  result: '成功' | '警告' | '失败'; // 操作结果
  securityLevel: '普通' | '警告' | '高风险'; // 安全级别
  detail: string;
}

// 7. 工作台数据驱动 (Dashboard Analytics)
// 系统审计三员卡片：每员的审计日志条数、高风险条数与警告条数
export interface RoleLogCount {
  role: '系统管理员' | '安全保密员' | '安全审计员';
  logCount: number; // 该角色的操作日志条数
  highRiskCount: number; // 其中安全级别为高风险的条数
  warningCount: number; // 其中安全级别为警告的条数
}
/** 系统审计筛选下拉选项：全部由审计日志记录推导，不再手写 */
export interface AuditFilterOptions {
  roles: Array<SystemAuditRecord['roleType']>;
  securityLevels: Array<SystemAuditRecord['securityLevel']>;
  operationTypes: Array<SystemAuditRecord['operationType']>;
  modules: string[];
  results: Array<SystemAuditRecord['result']>;
}

/** 系统审计筛选后汇总：随搜索与各下拉筛选联动 */
export interface SystemAuditSummary {
  filteredCount: number;
  totalCount: number;
  highRiskCount: number;
  warningCount: number;
  failedCount: number;
  operatorCount: number;
  moduleCount: number;
  earliestTime: string;
  latestTime: string;
}
export type ReturnReminderStatusKind = 'today' | 'upcoming' | 'overdue';

export interface ReturnReminderStatus {
  kind: ReturnReminderStatusKind;
  label: string;    // 今日到期 / 剩余N天 / 已逾期N天
  daysLeft: number; // 相对基准日的剩余天数，逾期为负
}

export interface DashboardReturnReminder {
  id: string;
  title: string;       // 档案题名
  borrower: string;    // 借阅人
  dept: string;        // 所属部门
  returnDate: string;  // 应还日期 (YYYY-MM-DD)
}

export interface DashboardReturnReminderWithStatus extends DashboardReturnReminder {
  status: ReturnReminderStatus;
}

export interface DashboardCategoryShare {
  name: string;
  count: number;   // 馆藏量（卷）
  pct: string;     // 如 32.68%
  value: number;   // 如 32.68
  color: string;
  barColor: string;
}

export interface DashboardBorrowTrendPoint {
  date: string;      // 月-日，如 11-04
  borrow: number;    // 当日借阅量
  returnItem: number; // 当日归还量
}

export interface DashboardTrendAxis {
  max: number;      // 坐标轴上限：由趋势数据最大值向上取整到 25 的倍数
  guides: number[]; // 刻度线数值：上限、三分之二、三分之一
}

export interface DashboardAnnouncement {
  id: string;
  tag: string;
  title: string;
  date: string;   // 发布日期 (YYYY-MM-DD)
  isNew: boolean; // 由发布日期相对基准日推导，不手写
}

export type DashboardKpiKey = 'collect' | 'organize' | 'inbound' | 'destroy';

export interface DashboardKpiItem {
  key: DashboardKpiKey;
  title: string;
  count: string;       // 千分位展示串，由原始数量推导，如 1,842
  unit: string;
  change: string;      // 如 +12.4% 较上月，由原始涨跌幅推导
  desc: string;
  color: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
}

export interface DashboardTodoItem {
  id: string;
  type: 'borrow' | 'appraisal';
  title: string;
  time: string;      // 待办时间 (YYYY-MM-DD HH:mm)
  shortDate: string; // 由 time 推导，如 11-03
  priority: string;
  user: string;
}

/** 工作台待办筛选键：全部 / 借阅审批 / 鉴定处置 */
export type DashboardTodoFilter = 'all' | DashboardTodoItem['type'];

/** 工作台待办筛选页签：条数由待办清单按类型推导，不再手写 */
export interface DashboardTodoFilterOption {
  key: DashboardTodoFilter;
  label: string;
  count: number;
}

/** 工作台借阅趋势汇总：随本周/本月切换联动，全部由趋势点推导 */
export interface DashboardTrendSummary {
  dayCount: number;          // 统计天数
  totalBorrow: number;       // 借阅合计（件）
  totalReturn: number;       // 归还合计（件）
  netBorrow: number;         // 净借出 = 借阅合计 - 归还合计
  avgBorrowPerDay: number;   // 日均借阅（1 位小数）
  avgReturnPerDay: number;   // 日均归还（1 位小数）
  peakBorrowDate: string;    // 借阅峰值日（MM-DD）
  peakBorrow: number;        // 借阅峰值（件）
  peakReturnDate: string;    // 归还峰值日（MM-DD）
  peakReturn: number;        // 归还峰值（件）
  returnRatePct: number;     // 归还/借阅比（%，1 位小数）
}

/** 工作台归还提醒汇总：逾期/今日到期/未到期由提醒状态推导 */
export interface DashboardReturnReminderSummary {
  totalCount: number;
  overdueCount: number;
  todayCount: number;
  upcomingCount: number;
  borrowerCount: number; // 涉及借阅人去重数
  deptCount: number;     // 涉及部门去重数
}

/** 工作台档案类型占比汇总：馆藏合计与最大门类由占比清单推导 */
export interface DashboardCategorySummary {
  totalCount: number;    // 馆藏合计（卷）
  categoryCount: number; // 门类数
  topName: string;       // 馆藏量最大的门类
  topPct: string;        // 最大门类占比，如 32.68%
}

/** 工作台公告汇总：新公告数与标签去重数由公告清单推导 */
export interface DashboardAnnouncementSummary {
  totalCount: number;
  newCount: number;
  tagCount: number;
  latestDate: string; // 最新发布日期 (YYYY-MM-DD)，无公告时为空串
}

// 8. 档案报表 - 历年保管期限情况 (Report Analytics)
export interface RetentionRecord {
  id: string;
  year: string;
  permanentVolume: number;  // 永久保管 (卷)
  thirtyYearVolume: number; // 30年保管 (卷)
  tenYearVolume: number;    // 10年保管 (卷)
  totalVolume: number;      // 当年案卷合计 (卷)，由三期限之和推导
  appraisedVolume: number;  // 到期鉴定数 (卷)，由销毁数 + 延期数推导
  disposedVolume: number;   // 合规销毁数 (卷)
  extendedVolume: number;   // 延期保管数 (卷)
}

// 8b. 档案报表 - 档案年度分布 (Report Analytics)
export interface YearDistRecord {
  id: string;
  year: string;
  volumeCount: number;      // 案卷数 (卷)
  fileCount: number;        // 文件数 (件)，由案卷数 × 4 推导
  boxCount: number;         // 盒数 (盒)，由案卷数 ÷ 10 推导
  digitalRate: string;      // 数字化率
  fondsCount: number;       // 形成全宗数
  growthRate: string;       // 增长率
  note: string;
}

// 8c. 档案报表 - 各档案库数量分布 (Report Analytics)
export interface RepoDistRecord {
  id: string;
  repoCode: string;
  repoName: string;
  category: string;
  volumeCount: number;      // 案卷数 (卷)
  fileCount: number;        // 文件数 (件)，保留原手写值（件/卷比在 10 条中为 1–6 不等，无统一口径）
  boxCount: number;         // 盒数 (盒)，由案卷数 ÷ 20 推导
  digitalRate: string;      // 数字化率
  capacityRate: string;     // 库容占用率
  manager: string;          // 库房管理员
}

// 8d. 档案报表 - 历年维护情况 (Report Analytics)
export interface MaintenanceRecord {
  id: string;
  year: string;
  projectName: string;      // 维护项目
  maintainType: string;     // 维护类型
  processedVolume: number;  // 处理案卷数 (卷)
  processedFiles: number;   // 处理文件数 (件)，由处理案卷数 × 每卷平均件数推导
  qualifiedRate: string;    // 合规达标率
  technician: string;       // 责任技师
  status: string;           // 状态
}

// 8e. 档案报表 - 档案年报 (Annual Report Analytics)
export interface AnnualReportRecord {
  id: string;
  fondsNo: string;           // 全宗号
  orgName: string;           // 单位名称
  orgType: string;           // 机构类别
  inflowVolume2026: number;  // 2026年度收进卷数
  inflowFile2026: number;    // 2026年度收进件数
  totalVolume: number;       // 馆藏累计总卷数
  openVolume: number;        // 开放档案卷数
  digitalPages: number;      // 年度数字化加工页数
  reportStatus: '已汇总核实' | '已上报国家局' | '初审复核中';
  submitDate: string;        // 填报日期
  auditor: string;           // 审核人
}

/** 档案年报筛选下拉选项：由年报清单推导，清单新增类别/状态/审核人时自动跟上 */
export interface AnnualReportFilterOptions {
  orgTypes: string[];
  reportStatuses: string[];
  auditors: string[];
}

/** 档案年报筛选后汇总：随机构类别、报送状态、审核人与检索词联动 */
export interface AnnualReportSummary {
  filteredCount: number;
  totalCount: number;
  inflowVolume: number;   // 筛选后 2026 年收进卷数合计
  inflowFiles: number;    // 筛选后 2026 年收进件数合计
  totalVolume: number;    // 筛选后馆藏总卷数合计
  openVolume: number;     // 筛选后开放档案卷数合计
  openRatePct: number;    // 开放比例（%，1 位小数），由开放卷数 ÷ 馆藏总卷数推导
  digitalPages: number;   // 筛选后数字化加工页数合计
  reportedCount: number;  // 筛选后已上报国家局家数
  verifiedCount: number;  // 筛选后已汇总核实家数
  reviewingCount: number; // 筛选后初审复核中家数
}

// 8f. 库房统计 - 密集架与库容资产明细 (Repository Analytics)
export interface RackStatisticItem {
  id: string;
  repoCode: string;          // 11 ~ 17
  repoName: string;          // 文书档案库房, 会计档案库房...
  rackCode: string;          // 001架, 002架...
  rackType: string;          // 智能电动密集架, 恒温恒湿特藏架, 防磁安全柜, 充氮标本展柜
  totalSlots: number;        // 总格位数 (72, 96, 120, 144)
  usedSlots: number;         // 已用格位
  boxCount: number;          // 存放档案盒数 (盒)，由已用格位 × 10 推导
  volumeCount: number;       // 在库卷数 (卷)，由盒数 × 每盒卷数推导（实物库房 1 卷/盒，其余 3 卷/盒）
  usageRate: number;         // 负荷率 (百分比)，保留原手写值（见 repositoryAnalytics.ts 说明）
  tempReading: string;       // 19.4℃
  humidityReading: string;   // 52%RH
  rfidCoverage: string;      // 100%
  envStatus: '恒温恒湿' | '正常' | '适宜' | '低温冷藏' | '防磁屏蔽' | '充氮密封';
  safetyCheck: '已安防巡检' | '实时布防';
  manager: string;           // 责任人
  lastAuditTime: string;     // 盘点时间
}

// 9. 档案利用 - 借阅统计 (Borrow Analytics)
export interface BorrowStatsSummary {
  totalCount: number;        // 借阅记录总数（单），即累计借阅利用总量
  recent7DayCount: number;   // 近 7 日新增借阅（单）
  electronicCount: number;   // 电子查阅单数
  electronicSharePct: number; // 电子查阅利用占比（%，1 位小数）
  paperCount: number;        // 纸质借阅单数
  paperSharePct: number;     // 纸质原件出库借阅占比（%，1 位小数）
  printCount: number;        // 打印复制单数
  returnedCount: number;     // 已归还卷数
  overdueCount: number;      // 已逾期卷数
  onTimeReturnRatePct: number; // 档案按期归还率（%，1 位小数）= 已归还 /（已归还 + 已逾期）
}

export interface BorrowDailyTrendPoint {
  date: string;     // 月-日，如 11-04
  fullDate: string; // 完整日期，如 2026-11-04
  label: string;    // 展示标签，如 11-05 (今日)
  borrows: number;  // 当日借阅发起量
  returns: number;  // 当日归还入库量
  max: number;      // 本组最大值（条形缩放分母，至少为 1）
}

export interface BorrowMonthlyTrendPoint {
  month: string;    // 年-月，如 2026-11
  label: string;    // 展示标签，如 2026年11月
  borrows: number;  // 当月借阅发起量
  returns: number;  // 当月归还入库量
  max: number;      // 本组最大值（条形缩放分母，至少为 1）
}

export interface BorrowCategoryShare {
  label: string;    // 门类名称，如 文书档案
  count: number;    // 借阅卷数
  pct: number;      // 占比（%，1 位小数）
  color: string;    // 条形颜色类名
}

export interface BorrowPurposeShare {
  label: string;    // 借阅目的，如 业务参考
  count: number;    // 单数
  pct: number;      // 占比（%，1 位小数）
}

// 10. 我的借阅 - 待审批 / 借阅历史列表（My Borrows）
export interface MyBorrowListItem {
  id: string;
  status: '待审批' | '未归还' | '已归还' | '超期'; // 本页展示状态
  borrowNo: string;        // 借阅单号
  borrowUser: string;       // 借阅人
  borrowType: '实体档案' | '电子档案'; // 借阅类型（纸质借阅为实体档案，其余为电子档案）
  borrowDept: string;       // 借阅部门
  borrowDate: string;       // 借阅时间 (YYYY-MM-DD)
  returnDate: string;       // 归还时间 (YYYY-MM-DD)
  purpose: string;          // 借阅目的
  remark: string;           // 备注（审批意见，无则为 ---）
  permission: string;       // 电子文件权限（由借阅方式推导）
  archiveTitle: string;     // 档案题名
  archiveNo: string;        // 档号
  fondsNo: string;          // 所属全宗号（档案目录记录）
  category: string;         // 档案门类（由档号中段映射）
  retention: string;        // 保管期限（档案目录记录）
  security: string;         // 密级（档案目录记录）
}

export interface MyBorrowLists {
  pending: MyBorrowListItem[]; // 待审批借阅
  history: MyBorrowListItem[]; // 借阅历史（已借出 / 已归还 / 已逾期）
}

/** 我的借阅页签：待审批 / 借阅历史 */
export type MyBorrowTab = 'pending' | 'history';

/**
 * 我的借阅筛选条件：关键字匹配单号 / 借阅人 / 题名 / 档号 / 目的，
 * 类型 / 状态 / 门类为精确匹配，高级检索的借阅人 / 部门为包含匹配；
 * 空字符串表示该项不筛选。
 */
export interface MyBorrowFilter {
  keyword: string;
  borrowType: string; // 实体档案 / 电子档案，空为全部
  status: string;     // 待审批 / 未归还 / 已归还 / 超期，空为全部
  category: string;   // 档案门类，空为全部
  borrower: string;   // 高级检索：借阅人姓名包含匹配
  dept: string;       // 高级检索：借阅部门包含匹配
}

/** 我的借阅筛选选项：由当前页签列表实际出现的值推导，不手写 */
export interface MyBorrowFilterOptions {
  borrowTypes: string[];
  statuses: string[];
  categories: string[];
}

/** 我的借阅筛选后汇总：随全部筛选条件联动 */
export interface MyBorrowSummary {
  filteredCount: number;   // 筛选后单数
  tabTotalCount: number;   // 当前页签总单数
  electronicCount: number; // 筛选后电子档案单数
  physicalCount: number;   // 筛选后实体档案单数
  borrowerCount: number;   // 筛选后借阅人数（去重）
  deptCount: number;       // 筛选后借阅部门数（去重）
  unreturnedCount: number; // 筛选后未归还单数
  overdueCount: number;    // 筛选后超期单数
  earliestBorrowDate: string; // 筛选后最早借阅日期，无结果时为 ---
  latestBorrowDate: string;   // 筛选后最晚借阅日期，无结果时为 ---
}

// 11. 我的收藏 - 收藏档案列表（My Favorites）
export interface MyFavoriteItem {
  id: string;
  status: string;           // 档案状态（在馆档案均为 档案馆）
  fondsNo: string;          // 全宗号（档案目录记录）
  year: string;             // 年度（档案形成时间年份）
  archiveNo: string;        // 档号（档案目录记录）
  title: string;            // 题名
  security: string;         // 密级（档案目录记录）
  retention: string;        // 保管期限（档案目录记录）
  docNo: string;            // 文号（目录记录未含，记为 ---）
  starTime: string;         // 收藏时间（取档案形成日期，目录记录只有日期）
  category: string;         // 档案门类（由档号中段映射）
  level: string;            // 档案级别（目录记录未含，记为 ---）
  medium: string;           // 档案形态（由载体类型映射）
}

/** 我的收藏高级检索下拉选项：均由当前收藏列表实际取值推导 */
export interface MyFavoriteFilterOptions {
  years: string[];       // 年度，倒序
  securities: string[];  // 密级，按公开 / 内部 / 秘密 / 机密顺序
  retentions: string[];  // 保管期限，永久在前、其余按年限倒序
  categories: string[];  // 档案门类
  fondsNos: string[];    // 全宗号
}

/** 我的收藏筛选后汇总：随快速检索与高级检索联动 */
export interface MyFavoritesSummary {
  filteredCount: number;    // 筛选后条数
  totalCount: number;       // 当前收藏总条数
  classifiedCount: number;  // 筛选后秘密 + 机密条数
  permanentCount: number;   // 筛选后永久保管条数
  categoryCount: number;    // 筛选后门类数（去重）
  fondsCount: number;       // 筛选后全宗数（去重）
  earliestYear: string;     // 筛选后最早年度，无结果时为 ---
  latestYear: string;       // 筛选后最晚年度，无结果时为 ---
}

// 12. 我的 - 个人待办与处理履历（My Account）
export interface PersonalTask {
  id: string;
  taskNo: string;           // 任务单号
  taskName: string;         // 任务事项名称
  taskType: string;         // 事项类型
  submitTime: string;       // 提交时间
  deadline: string;         // 办理期限
  securityLevel: string;    // 密级要求
  status: string;           // 当前进度
}

/** 当前登录用户资料（顶栏与我的账户页共用同一份） */
export interface AccountProfile {
  name: string;             // 姓名
  role: string;             // 角色
  roleGroup: string;        // 角色所属组
  employeeNo: string;       // 工号
  department: string;       // 所属部门
  certificate: string;      // 证书说明
  zeroViolationDays: number; // 安全保密零违规天数
}

/** 我的待办筛选汇总（随筛选条件联动） */
export interface PersonalTaskSummary {
  total: number;            // 筛选后任务总数
  actionable: number;       // 其中待我审核 / 处理中数
  completed: number;        // 其中已完成数
}

// 13. 条目检索 - 检索结果条目（Catalog Search）
export interface CatalogSearchItem {
  id: string;
  title: string;            // 文件题名（档案目录记录）
  year: number;             // 年度（形成时间年份）
  archiveRefCode: string;   // 文件档号（档案目录记录）
  docNo: string;            // 文号（目录记录未含，记为 ---）
  securityLevel: '公开' | '内部' | '秘密' | '机密'; // 密级（档案目录记录）
  retentionPeriod: '永久' | '30年' | '10年'; // 保管期限（档案目录记录）
  category: string;         // 档案门类（由档号中段映射）
  author: string;           // 责任者（档案目录记录）
  creationDate: string;     // 成文日期（档案形成时间）
}

// 13b. 条目检索 - 全宗下拉选项（首页与结果页两处下拉共用同一份）
export interface CatalogFondsOption {
  value: string;            // 下拉值（全宗名称）
  label: string;            // 下拉显示（含全宗号，如 成都市交通运输局全宗 (F012)）
}

// 13c. 条目检索 - 结果页筛选下拉选项（由检索数据集推导）
export interface CatalogFilterOptions {
  securityLevels: string[];   // 密级选项（公开 / 内部 / 秘密 / 机密中实际出现的）
  retentionPeriods: string[]; // 保管期限选项（永久 / 30年 / 10年中实际出现的）
  years: number[];            // 年度选项（降序）
}

// 13d. 条目检索 - 门类筛选签条数（随关键词与其余筛选联动）
export interface CatalogCategoryCount {
  category: string;           // 档案门类
  count: number;              // 当前其余筛选下该门类条数
}

// 13e. 条目检索 - 筛选后汇总（随门类、密级、保管期限与年度筛选联动）
export interface CatalogSummary {
  filteredCount: number;      // 筛选后条数
  totalCount: number;         // 检索数据集总条数
  classifiedCount: number;    // 其中秘密 / 机密条数
  permanentCount: number;     // 其中永久保管条数
  categoryCount: number;      // 门类去重数
  authorCount: number;        // 责任者去重数
  earliestYear: number;       // 最早年度（无结果时为 0）
  latestYear: number;         // 最晚年度（无结果时为 0）
}

// 14. 档案销毁 - 目录树年份节点（由待销毁与已销毁记录推导）
export interface DestroyDirectoryTreeYear {
  label: string;            // 年份显示，如 2026年
  year: number;             // 年份数字
  count: number;            // 该目录该年份下的记录条数
}

// 15. 档案销毁 - 目录树目录节点（由待销毁与已销毁记录推导）
export interface DestroyDirectoryTreeNode {
  name: string;             // 目录名，如 文书档案
  total: number;            // 该目录下的记录总条数
  years: DestroyDirectoryTreeYear[]; // 年份节点，年份降序
}

// 15b. 档案销毁 - 筛选下拉选项（由待销毁与已销毁记录推导）
export interface DestroyFilterOptions {
  securityLevels: string[];   // 密级选项（实际出现的，按公开到机密排序）
  years: number[];            // 年度选项（降序，与目录树年份共用同一状态）
}

// 15c. 档案销毁 - 筛选后汇总（随目录、年度、密级与题名筛选联动）
export interface DestroySummary {
  filteredCount: number;      // 当前页签筛选后条数
  totalCount: number;         // 当前页签总条数
  internalOrAboveCount: number; // 其中内部及以上密级条数
  folderCount: number;        // 目录去重数
  earliestYear: number;       // 最早年度（无结果时为 0）
  latestYear: number;         // 最晚年度（无结果时为 0）
}

// 16. 专题编研 - 左侧专题树年份节点（由专题编研记录推导）
export interface ResearchTreeYear {
  label: string;            // 年份显示，如 2026年
  year: number;             // 年份数字
  total: number;            // 该专题该年份下的记录条数
  published: number;        // 其中已发布条数
}

// 17. 专题编研 - 左侧专题树专题节点（由专题编研记录推导）
export interface ResearchTreeTopic {
  name: string;             // 专题名，如 大事记
  total: number;            // 该专题下的记录总条数
  published: number;        // 其中已发布条数
  years: ResearchTreeYear[]; // 年份节点，年份降序
}

// 17b. 专题编研 - 编研档案条目（原定义在页面内，迁入类型层与筛选/汇总共用）
export interface TopicArchiveItem {
  id: string;
  status: '正式库';
  publishStatus: '已发布' | '未发布';
  topic: '大事记' | '重点项目' | '机构沿革';
  year: number;
  refCode: string;
  title: string;
  securityLevel: '公开' | '内部' | '秘密' | '机密';
  retention: '10年' | '30年' | '永久';
  docNo: string;
  archivedDate: string;
  publishDate?: string;
  publishChannel?: string;
}

// 17c. 专题编研 - 筛选下拉选项（由编研清单推导，高级检索与筛选条共用）
export interface ResearchFilterOptions {
  years: number[];            // 归档年度，降序
  publishStatuses: string[];  // 发布状态
  securityLevels: string[];   // 密级
  retentions: string[];       // 保管期限
  publishChannels: string[];  // 已实际使用的发布渠道
}

// 17d. 专题编研 - 筛选后汇总（随专题树、题名与四组下拉筛选联动）
export interface ResearchSummary {
  filteredCount: number;      // 筛选后条数
  totalCount: number;         // 编研清单总条数
  publishedCount: number;     // 其中已发布条数
  unpublishedCount: number;   // 其中未发布条数
  publishRatePct: number;     // 已发布占比（%）
  topicCount: number;         // 涉及专题去重数
  internalOrAboveCount: number; // 其中内部及以上密级条数
  permanentCount: number;     // 其中永久保管条数
  channelCount: number;       // 已使用发布渠道去重数
}

// 17e. 专题编研 - 发布渠道配置（发布弹窗选项，文案与原写死一致）
export interface ResearchPublishChannelOption {
  value: string;
  label: string;
}

// 库房分类树节点
export interface RepoTreeNode {
  id: string;
  repoCode: string; // 编号，如 "11"
  name: string;     // 如 "文书档案库房"
  fullName: string; // 如 "文书档案库房（编号11）"
  shortName: string;// 如 "文书库房"
  categoryLabel: string; // "文书档案"
  manager: string;  // 库房管理员
  remarks: string;  // 备注
  totalRacks: number;   // 档案架数量
  totalGrids: number;   // 总格位数量
  totalBoxes: number;   // 总档案盒数
  storedCount: string;  // 存放量 (如 "420,800 卷")
}

// 18. 登录页 - 平台品牌与预置账号配置（登录页数据驱动）
export interface LoginConfig {
  platformName: string;     // 平台名称，如 档案智能管理平台
  platformSubtitle: string; // 平台副标题
  securityNote: string;     // 页脚安全提示
  defaultUsername: string;  // 预填且唯一允许登录的账号
  defaultPassword: string;  // 预填且唯一允许登录的密码
  authDelayMs: number;      // 模拟鉴权等待毫秒数
}

// 19. 全文检索 - 正文命中记录与筛选选项（全文检索页数据驱动）
export interface FullTextRecord {
  id: string;
  archiveRefCode: string;
  fondsCode: string;
  fondsName: string;
  title: string;
  archiveType: string;
  author: string;
  year: number;
  writtenDate: string;
  archivedDate: string;
  retentionPeriod: string;
  securityLevel: string;
  pageCount: number;
  hitSnippet: string;
  hitPage: number;
  totalHits: number;
  fileFormat: string;
  hasPermission: boolean;
}

export interface FullTextFilterOptions {
  fondsNames: string[];       // 全宗下拉：数据集全部全宗，首现顺序
  archiveTypes: string[];     // 档案类型下拉：首现顺序
  retentionPeriods: string[]; // 保管期限下拉：永久 / 30年 / 10年
  securityLevels: string[];   // 密级下拉：公开 / 内部 / 秘密 / 机密
}

// 20. 档案收集 - 文件 / 案卷列表与筛选汇总（档案收集页数据驱动）
export interface InflowFileItem {
  id: string;
  status: '收集中' | '待提交' | '已提交' | '已审查';
  source: 'OA归档文件' | '电子文件登记' | '接口采集' | '离线EEP包';
  title: string;
  fondsNo: string;
  year: number;
  refCode: string;
  docNo: string;
  author: string;
  writtenDate: string;
  securityLevel: '公开' | '内部' | '秘密' | '机密';
  retention: '永久' | '30年' | '10年';
  unit: string;
  archivedDate: string;
  folderName: string;
  className: string;
}

export interface InflowVolumeItem {
  id: string;
  status: '收集中' | '组卷完成' | '已提交';
  source: 'OA归档文件' | '电子文件登记' | '工程审批系统' | '接口采集';
  title: string;
  fondsNo: string;
  year: number;
  volumeNo: string;
  itemIndex: number;
  refCode: string;
  dateRange: string;
  pageCount: number;
  fileCount: number;
  orgUnit: string;
  prepDate: string;
  author: string;
  writtenDate: string;
  securityLevel: '公开' | '内部' | '秘密' | '机密';
  retention: '永久' | '30年' | '10年';
  unit: string;
  archivedDate: string;
  folderName: string;
  className: string;
}

/** 目录树年份节点：由文件与案卷两份清单共同推导 */
export interface InflowTreeYear {
  label: string; // 如 2026年
  count: number; // 该目录该年份下文件 + 案卷条数
}

/** 目录树目录节点 */
export interface InflowTreeNode {
  name: string;
  total: number; // 该目录下文件 + 案卷总条数
  years: InflowTreeYear[]; // 年份降序
}

/** 分类表选项：label 含括注（与原分类表一致），count 为两清单合计条数 */
export interface InflowCategoryOption {
  label: string;
  count: number;
}

/** 状态 / 来源筛选选项：文件与案卷两页签各一份，只列实际出现的取值 */
export interface InflowFilterOptions {
  fileStatuses: string[];
  volumeStatuses: string[];
  fileSources: string[];
  volumeSources: string[];
}

/** 筛选后汇总：随目录 / 分类 / 状态 / 来源 / 搜索联动 */
export interface InflowSummary {
  fileCount: number;
  volumeCount: number;
  collectingCount: number; // 收集中（文件 + 案卷）
  awaitingCount: number;   // 待提交（文件）+ 组卷完成（案卷）
  submittedCount: number;  // 已提交（文件 + 案卷）
  reviewedCount: number;   // 已审查（文件）
}

// 21. 档案管理 - 文件 / 案卷列表与筛选汇总（档案管理页数据驱动）
export interface ManageFileItem {
  id: string;
  status: '在档保管' | '待期满鉴定' | '四性检测合格' | '已归档盘点' | '转交中' | '借阅锁定';
  source: '机关归档' | '综合档案馆移交' | '在线实时归档' | '数字档案室同步';
  title: string;
  fondsNo: string;
  year: number;
  refCode: string;
  docNo: string;
  author: string;
  writtenDate: string;
  securityLevel: '公开' | '内部' | '秘密' | '机密';
  retention: '永久' | '30年' | '10年';
  unit: string;
  archivedDate: string;
  folderName: string;
  className: string;
}

export interface ManageVolumeItem {
  id: string;
  status: '在档保管' | '卷内已盘点' | '鉴定预备' | '四性复测通过';
  source: '机关归档' | '综合档案馆移交' | '工程审批系统' | '在线实时归档';
  title: string;
  fondsNo: string;
  year: number;
  volumeNo: string;
  itemIndex: number;
  refCode: string;
  dateRange: string;
  pageCount: number;
  fileCount: number;
  orgUnit: string;
  prepDate: string;
  author: string;
  writtenDate: string;
  securityLevel: '公开' | '内部' | '秘密' | '机密';
  retention: '永久' | '30年' | '10年';
  unit: string;
  archivedDate: string;
  folderName: string;
  className: string;
}

/** 目录树年份节点：由文件与案卷两份清单共同推导 */
export interface ManageTreeYear {
  label: string; // 如 2026年
  count: number; // 该目录该年份下文件 + 案卷条数
}

/** 目录树目录节点 */
export interface ManageTreeNode {
  name: string;
  total: number; // 该目录下文件 + 案卷总条数
  years: ManageTreeYear[]; // 年份降序
}

/** 分类表选项：label 含括注（与原分类表一致），count 为两清单合计条数 */
export interface ManageCategoryOption {
  label: string;
  count: number;
}

/** 状态 / 保管期限筛选选项：状态两页签各一份，期限两页签共用 */
export interface ManageFilterOptions {
  fileStatuses: string[];
  volumeStatuses: string[];
  retentions: string[];
}

/** 筛选后汇总：随目录 / 分类 / 状态 / 期限 / 搜索联动 */
export interface ManageSummary {
  fileCount: number;
  volumeCount: number;
  permanentCount: number;  // 永久保管（文件 + 案卷）
  classifiedCount: number; // 秘密 + 机密（文件 + 案卷）
  pendingCount: number;    // 待期满鉴定（文件）+ 鉴定预备（案卷）
  lockedCount: number;     // 借阅锁定 + 转交中（文件）
  volumePageCount: number; // 筛选后案卷总页数
  volumeFileCount: number; // 筛选后案卷卷内文件数
}

/** 鉴定审批待我审批条目：由共享鉴定记录推导，见 appraisalAnalytics */
export interface PendingApprovalItem {
  id: string;
  status: '鉴定审批中';
  type: '保管鉴定' | '密级鉴定';
  applicant: string;
  result: string;
  reason: string;
  applyTime: string;
}

/** 鉴定审批历史条目 */
export interface ApprovalHistoryItem {
  id: string;
  status: '已处理审批';
  type: '保管鉴定' | '密级鉴定';
  applicant: string;
  result: string;
  reason: string;
  applyTime: string;
  approveTime: string;
  approveResult: '同意' | '不同意' | string;
}

/** 鉴定审批筛选条件：申请人关键字与三组下拉，审批结果仅历史页签生效 */
export interface AppraisalApprovalFilter {
  applicant: string;
  type: string;
  result: string;
  approveResult: string;
}

/** 鉴定审批筛选选项：由待审批与历史两份清单合并推导 */
export interface AppraisalApprovalFilterOptions {
  types: string[];
  results: string[];
  approveResults: string[];
}

/** 鉴定审批筛选后汇总：随当前页签与全部筛选条件联动 */
export interface AppraisalApprovalSummary {
  filteredCount: number;
  totalCount: number;
  custodyCount: number;
  classificationCount: number;
  applicantCount: number;
  destroyCount: number;
  agreedCount: number;
  rejectedCount: number;
  earliestTime: string;
  latestTime: string;
}

/** 档案鉴定页保管到期条目 */
export interface ExpirationItem {
  id: string;
  status: '待鉴定' | '已延期' | '待销毁';
  archivedDate: string;
  retention: '10年' | '30年' | '永久';
  fondsNo: string;
  year: number;
  refCode: string;
  title: string;
  securityLevel: '公开' | '内部' | '秘密' | '机密';
  folderName: string;
}

/** 档案鉴定页保管鉴定 / 密级鉴定任务条目 */
export interface AppraisalTaskItem {
  id: string;
  status: '待鉴定' | '审批中' | '已通过' | '被驳回';
  title: string;
  applicant: string;
  applyTime: string;
  folderName: string;
  currentSecurity?: string;
  targetSecurity?: string;
  currentRetention?: string;
  targetRetention?: string;
}

/** 档案鉴定页目录树节点：门类、到期清单实际年度与三页签合计条数均由数据推导 */
export interface ArchiveAppraisalTreeNode {
  name: string;
  years: string[];
  count: number;
}

/** 档案鉴定页任务状态计数签 */
export interface AppraisalStatusPill {
  label: string;
  count: number;
}

/** 保管到期筛选后汇总：随目录、年度与题名检索联动 */
export interface ExpirationAppraisalSummary {
  filteredCount: number;
  totalCount: number;
  pendingCount: number;
  extendedCount: number;
  destroyCount: number;
  classifiedCount: number;
  selectedCount: number;
  earliestYear: string;
  latestYear: string;
}

/** 保管 / 密级鉴定筛选后汇总：随目录、状态签与题名检索联动 */
export interface TaskAppraisalSummary {
  filteredCount: number;
  totalCount: number;
  pendingCount: number;
  reviewingCount: number;
  approvedCount: number;
  rejectedCount: number;
  applicantCount: number;
  earliestTime: string;
  latestTime: string;
}

/** 档案整理页目录树年份节点：由文件与案卷清单实际年度推导 */
export interface OrganizeTreeYear {
  label: string;
  count: number;
}

/** 档案整理页目录树节点：目录、年度与条数由文件与案卷清单推导 */
export interface OrganizeTreeNode {
  name: string;
  total: number;
  years: OrganizeTreeYear[];
}

/** 档案整理页分类表节点：分类与条数由文件与案卷清单推导 */
export interface OrganizeCategoryNode {
  name: string;
  count: number;
}

/** 档案整理页筛选下拉选项：由当前页签清单实际出现的值推导 */
export interface OrganizeFilterOptions {
  statuses: string[];
  sources: string[];
  securityLevels: string[];
  retentions: string[];
}

/** 档案整理页筛选后汇总：随目录、分类、四项下拉与题名检索联动 */
export interface OrganizeSummary {
  filteredCount: number;
  totalCount: number;
  organizingCount: number;
  archivedCount: number;
  internalOrAboveCount: number;
  folderCount: number;
  categoryCount: number;
}
