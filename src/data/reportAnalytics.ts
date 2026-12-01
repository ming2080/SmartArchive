import type { RetentionRecord, YearDistRecord } from '../types/archive';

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
