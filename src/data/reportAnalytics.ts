import type { MaintenanceRecord, RepoDistRecord, RetentionRecord, YearDistRecord } from '../types/archive';

/**
 * 档案报表数据驱动：历年保管期限情况。
 * 口径（与档案年度分布表交叉核对，2017–2026 年 10 条全部吻合）：
 * - 当年案卷合计 = 永久保管 + 30年保管 + 10年保管，与年度分布表的当年案卷数一致；
 * - 到期鉴定数 = 合规销毁数 + 延期保管数，到期档案要么销毁、要么延期，两数之和即鉴定总数。
 * 原始记录只写三期限卷数与销毁、延期数，合计与鉴定数由上面两式推导，不再手写。
 */

/** 保管期限原始记录：只写年度、三期限卷数、销毁数与延期数 */
const retentionSources: Array<
  Omit<RetentionRecord, 'totalVolume' | 'appraisedVolume'>
> = [
  { id: 'rt-2026', year: '2026', permanentVolume: 28400, thirtyYearVolume: 14500, tenYearVolume: 5720, disposedVolume: 120, extendedVolume: 1730 },
  { id: 'rt-2025', year: '2025', permanentVolume: 29800, thirtyYearVolume: 15200, tenYearVolume: 6200, disposedVolume: 180, extendedVolume: 1920 },
  { id: 'rt-2024', year: '2024', permanentVolume: 28900, thirtyYearVolume: 14800, tenYearVolume: 6100, disposedVolume: 150, extendedVolume: 1830 },
  { id: 'rt-2023', year: '2023', permanentVolume: 27600, thirtyYearVolume: 14100, tenYearVolume: 5800, disposedVolume: 110, extendedVolume: 1640 },
  { id: 'rt-2022', year: '2022', permanentVolume: 26400, thirtyYearVolume: 13500, tenYearVolume: 5400, disposedVolume: 90, extendedVolume: 1530 },
  { id: 'rt-2021', year: '2021', permanentVolume: 25100, thirtyYearVolume: 12900, tenYearVolume: 5200, disposedVolume: 80, extendedVolume: 1430 },
  { id: 'rt-2020', year: '2020', permanentVolume: 24300, thirtyYearVolume: 12500, tenYearVolume: 5000, disposedVolume: 70, extendedVolume: 1350 },
  { id: 'rt-2019', year: '2019', permanentVolume: 23100, thirtyYearVolume: 11800, tenYearVolume: 4600, disposedVolume: 60, extendedVolume: 1290 },
  { id: 'rt-2018', year: '2018', permanentVolume: 22200, thirtyYearVolume: 11400, tenYearVolume: 4500, disposedVolume: 50, extendedVolume: 1230 },
  { id: 'rt-2017', year: '2017', permanentVolume: 21300, thirtyYearVolume: 10900, tenYearVolume: 4200, disposedVolume: 40, extendedVolume: 1170 },
];

/** 生成历年保管期限情况（按年度倒序）：合计与鉴定数由口径推导 */
export function buildRetentionData(): RetentionRecord[] {
  return retentionSources.map((item) => ({
    ...item,
    totalVolume: item.permanentVolume + item.thirtyYearVolume + item.tenYearVolume,
    appraisedVolume: item.disposedVolume + item.extendedVolume,
  }));
}

/**
 * 档案年度分布数据驱动：文件数与盒数由案卷数推导。
 * 口径（10 年 10 条逐行核对）：
 * - 文件数 = 案卷数 × 4（每卷平均 4 件），盒数 = 案卷数 ÷ 10（每盒 10 卷），
 *   两式在 2017–2026 年全部 10 条上精确成立；
 * - 案卷数与保管期限表交叉核对：当年案卷合计 = 永久保管 + 30年保管 + 10年保管，
 *   2017–2026 年 10 条全部吻合；
 * - 增长率保留原手写值：它与案卷数逐年变化不一致（如 2026 年案卷数较 2025 年
 *   下降，增长率仍记 +3.8%），原始口径未说明其计算基准，不由案卷数反推、不改数。
 */

/** 档案年度分布原始记录：只写年度、案卷数、数字化率、全宗数、增长率与备注 */
const yearDistSources: Array<
  Omit<YearDistRecord, 'fileCount' | 'boxCount'>
> = [
  { id: 'yd-2026', year: '2026', volumeCount: 48620, digitalRate: '99.8%', fondsCount: 146, growthRate: '+3.8%', note: '2026年1-11月政务信息化与重大项目归档' },
  { id: 'yd-2025', year: '2025', volumeCount: 51200, digitalRate: '99.6%', fondsCount: 145, growthRate: '+8.7%', note: '各机关事业单位年度收官综合整编' },
  { id: 'yd-2024', year: '2024', volumeCount: 49800, digitalRate: '99.2%', fondsCount: 142, growthRate: '+8.8%', note: '全面推行电子公文单套制归档' },
  { id: 'yd-2023', year: '2023', volumeCount: 47500, digitalRate: '98.8%', fondsCount: 140, growthRate: '+8.4%', note: '世界大运会专项保障档案接收' },
  { id: 'yd-2022', year: '2022', volumeCount: 45300, digitalRate: '98.4%', fondsCount: 138, growthRate: '+8.1%', note: '公园城市示范区建设重大工程归档' },
  { id: 'yd-2021', year: '2021', volumeCount: 43200, digitalRate: '97.5%', fondsCount: 135, growthRate: '+7.6%', note: '市级财政预算一体化凭证接收' },
  { id: 'yd-2020', year: '2020', volumeCount: 41800, digitalRate: '96.8%', fondsCount: 132, growthRate: '+7.2%', note: '疫情防控应急专项档案专题建档' },
  { id: 'yd-2019', year: '2019', volumeCount: 39500, digitalRate: '95.4%', fondsCount: 128, growthRate: '+6.9%', note: '天府国际机场建设一期工程档案' },
  { id: 'yd-2018', year: '2018', volumeCount: 38100, digitalRate: '94.0%', fondsCount: 125, growthRate: '+6.5%', note: '全市重点产业招商引资合同公证卷' },
  { id: 'yd-2017', year: '2017', volumeCount: 36400, digitalRate: '92.8%', fondsCount: 122, growthRate: '+6.2%', note: '国家中心城市空间规划档案移交' },
];

/** 生成档案年度分布（按年度倒序）：文件数与盒数由案卷数推导 */
export function buildYearDistData(): YearDistRecord[] {
  return yearDistSources.map((item) => ({
    ...item,
    fileCount: item.volumeCount * 4,
    boxCount: item.volumeCount / 10,
  }));
}

/**
 * 各档案库数量分布数据驱动：盒数由案卷数推导。
 * 口径（10 库 10 条逐行核对）：
 * - 盒数 = 案卷数 ÷ 20（每盒 20 卷），10 条全部精确成立；
 *   合计校验：案卷合计 1,404,920 卷，盒数合计 70,246 盒，1,404,920 ÷ 20 = 70,246 吻合；
 * - 文件数保留原手写值：件/卷比在 10 条中为 1–6 不等（如声像 2.0、实物 1.0、
 *   人事 6.0，文书 1,682,000 ÷ 556,400 ≈ 3.02），无统一口径，不由案卷数反推、不改数。
 */

/** 各档案库数量分布原始记录：只写库号、库名、门类、案卷数、文件数、数字化率、库容占用率与管理员 */
const repoDistSources: Array<Omit<RepoDistRecord, 'boxCount'>> = [
  { id: 'rd-01', repoCode: '11号库', repoName: '文书档案库房', category: '文书档案', volumeCount: 556400, fileCount: 1682000, digitalRate: '99.8%', capacityRate: '79.5%', manager: '王建华' },
  { id: 'rd-02', repoCode: '12号库', repoName: '会计档案库房', category: '会计档案', volumeCount: 238100, fileCount: 714300, digitalRate: '99.5%', capacityRate: '79.4%', manager: '李志强' },
  { id: 'rd-03', repoCode: '13号库', repoName: '基建档案库房', category: '基建档案', volumeCount: 191200, fileCount: 573600, digitalRate: '99.2%', capacityRate: '76.5%', manager: '陈海峰' },
  { id: 'rd-04', repoCode: '14号库', repoName: '设备档案库房', category: '设备档案', volumeCount: 109800, fileCount: 329400, digitalRate: '98.9%', capacityRate: '61.0%', manager: '郑慧敏' },
  { id: 'rd-05', repoCode: '15号库', repoName: '照片档案库房', category: '照片档案', volumeCount: 95600, fileCount: 286800, digitalRate: '100.0%', capacityRate: '79.7%', manager: '周雅婷' },
  { id: 'rd-06', repoCode: '16号库', repoName: '声像档案库房', category: '声像档案', volumeCount: 66800, fileCount: 133600, digitalRate: '100.0%', capacityRate: '44.5%', manager: '孙培强' },
  { id: 'rd-07', repoCode: '17号库', repoName: '实物档案库房', category: '实物档案', volumeCount: 51020, fileCount: 51020, digitalRate: '97.6%', capacityRate: '50.1%', manager: '钱学亮' },
  { id: 'rd-08', repoCode: '18号库', repoName: '科技农业特藏库', category: '科技档案', volumeCount: 42100, fileCount: 126300, digitalRate: '99.1%', capacityRate: '58.2%', manager: '黄文杰' },
  { id: 'rd-09', repoCode: '19号库', repoName: '干部人事专档库', category: '人事档案', volumeCount: 32500, fileCount: 195000, digitalRate: '100.0%', capacityRate: '65.0%', manager: '赵敏' },
  { id: 'rd-10', repoCode: '20号库', repoName: '重大外事文献库', category: '外事档案', volumeCount: 21400, fileCount: 64200, digitalRate: '99.7%', capacityRate: '42.8%', manager: '林秀英' },
];

/** 生成各档案库数量分布：盒数由案卷数推导 */
export function buildRepoDistData(): RepoDistRecord[] {
  return repoDistSources.map((item) => ({
    ...item,
    boxCount: item.volumeCount / 20,
  }));
}

/**
 * 历年维护情况数据驱动：处理文件数由处理案卷数与维护类型推导。
 * 口径（10 条逐行核对，全部精确成立）：
 * - 处理文件数 = 处理案卷数 × 每卷平均件数；
 * - 每卷平均件数按维护类型：数字化保护 6 件/卷（高保真翻拍单卷件数多）、
 *   图纸精修 4 件/卷、声像防磁维护 3 件/卷，其余类型 5 件/卷；
 * - 合规达标率、责任技师与状态保留原手写值：无统一口径可推导，不改数。
 */

/** 每卷平均件数（件/卷）：按维护类型，未列出的类型默认 5 */
const maintenanceFilesPerVolume: Record<string, number> = {
  '数字化保护': 6,
  '图纸精修': 4,
  '声像防磁维护': 3,
};

/** 历年维护情况原始记录：只写年度、项目、类型、处理案卷数、达标率、技师与状态 */
const maintenanceSources: Array<Omit<MaintenanceRecord, 'processedFiles'>> = [
  { id: 'mt-01', year: '2026', projectName: '破损历史公文抢救性脱酸与丝网加固', maintainType: '脱酸加固修复', processedVolume: 2450, qualifiedRate: '100.0%', technician: '王海滨', status: '已质检验收' },
  { id: 'mt-02', year: '2026', projectName: '高保真数字翻拍与彩色防霉微环境处置', maintainType: '数字化保护', processedVolume: 3100, qualifiedRate: '99.8%', technician: '周雅婷', status: '已质检验收' },
  { id: 'mt-03', year: '2025', projectName: '重点历史工程图纸平整修裱与去褶处理', maintainType: '图纸精修', processedVolume: 1850, qualifiedRate: '99.5%', technician: '刘世荣', status: '已质检验收' },
  { id: 'mt-04', year: '2025', projectName: '七氟丙烷气体灭火管网充压与传感器标定', maintainType: '安防消防维保', processedVolume: 4200, qualifiedRate: '100.0%', technician: '郑慧敏', status: '定期巡检合格' },
  { id: 'mt-05', year: '2024', projectName: '声像历史磁带消磁检测与无损转录翻拍', maintainType: '声像防磁维护', processedVolume: 1280, qualifiedRate: '100.0%', technician: '孙培强', status: '已质检验收' },
  { id: 'mt-06', year: '2024', projectName: '特藏库微循环恒温恒湿空调系统综合调优', maintainType: '微环境调控', processedVolume: 5600, qualifiedRate: '99.7%', technician: '王建华', status: '正常运行' },
  { id: 'mt-07', year: '2023', projectName: '纸质文书档案防虫防霉绿色环保消杀熏蒸', maintainType: '防虫防霉', processedVolume: 8200, qualifiedRate: '100.0%', technician: '陈海峰', status: '已复检无虫害' },
  { id: 'mt-08', year: '2023', projectName: '老旧底片胶卷冷藏特种无酸纸袋分装更换', maintainType: '保护封套更换', processedVolume: 1950, qualifiedRate: '99.6%', technician: '周雅婷', status: '已质检验收' },
  { id: 'mt-09', year: '2022', projectName: '全宗档案元数据条目完整性补漏复核', maintainType: '数据质量治理', processedVolume: 6400, qualifiedRate: '99.4%', technician: '李志强', status: '已建档入库' },
  { id: 'mt-10', year: '2022', projectName: '库区密集架机械导轨激光校准与电气润滑', maintainType: '机械系统保养', processedVolume: 4800, qualifiedRate: '100.0%', technician: '郑慧敏', status: '保养合格' },
];

/** 生成历年维护情况（按年度倒序）：处理文件数由处理案卷数与维护类型推导 */
export function buildMaintenanceData(): MaintenanceRecord[] {
  return maintenanceSources.map((item) => ({
    ...item,
    processedFiles:
      item.processedVolume * (maintenanceFilesPerVolume[item.maintainType] ?? 5),
  }));
}
