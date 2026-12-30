import type {
  AnnualReportFilterOptions,
  AnnualReportRecord,
  AnnualReportSummary,
} from '../types/archive';

/**
 * 档案年报数据驱动：年报清单抽离到数据模块，筛选选项与汇总由清单推导。
 * 原机构类别下拉只写了 5 类，清单里实际有 11 类（市级综合部门、专业执法、
 * 公用交通、卫健、综合防灾、经济监督等 6 类选不到）；改为由清单去重推导，
 * 报送状态与新增的审核人筛选同理，清单增删时下拉自动跟上。
 */

/** 档案年报清单（12 家全宗单位） */
export const annualReports: AnnualReportRecord[] = [
  { id: 'ar-01', fondsNo: '0001', orgName: '成都市人民政府办公厅', orgType: '市级党政机关', inflowVolume2026: 2840, inflowFile2026: 14200, totalVolume: 68400, openVolume: 51200, digitalPages: 85200, reportStatus: '已上报国家局', submitDate: '2026-11-03', auditor: '王海滨' },
  { id: 'ar-02', fondsNo: '0012', orgName: '成都市发展和改革委员会', orgType: '市级经济部门', inflowVolume2026: 2160, inflowFile2026: 10800, totalVolume: 52100, openVolume: 39600, digitalPages: 64800, reportStatus: '已上报国家局', submitDate: '2026-11-03', auditor: '李国强' },
  { id: 'ar-03', fondsNo: '0025', orgName: '成都市经济和信息化局', orgType: '市级经济部门', inflowVolume2026: 1980, inflowFile2026: 9900, totalVolume: 43800, openVolume: 31200, digitalPages: 59400, reportStatus: '已汇总核实', submitDate: '2026-11-02', auditor: '张建军' },
  { id: 'ar-04', fondsNo: '0038', orgName: '成都市财政局', orgType: '市级综合部门', inflowVolume2026: 3420, inflowFile2026: 20520, totalVolume: 78900, openVolume: 42100, digitalPages: 123120, reportStatus: '已上报国家局', submitDate: '2026-11-02', auditor: '陈丽娜' },
  { id: 'ar-05', fondsNo: '0046', orgName: '成都市规划和自然资源局', orgType: '市级自然资源', inflowVolume2026: 4120, inflowFile2026: 16480, totalVolume: 92400, openVolume: 61800, digitalPages: 148320, reportStatus: '已上报国家局', submitDate: '2026-11-01', auditor: '赵长青' },
  { id: 'ar-06', fondsNo: '0053', orgName: '成都市住房和城乡建设局', orgType: '市级建管部门', inflowVolume2026: 3850, inflowFile2026: 15400, totalVolume: 86500, openVolume: 58200, digitalPages: 138600, reportStatus: '已汇总核实', submitDate: '2026-11-01', auditor: '周志斌' },
  { id: 'ar-07', fondsNo: '0069', orgName: '成都市人力资源和社会保障局', orgType: '市级民生部门', inflowVolume2026: 3100, inflowFile2026: 18600, totalVolume: 71200, openVolume: 45600, digitalPages: 111600, reportStatus: '已上报国家局', submitDate: '2026-10-31', auditor: '林秀英' },
  { id: 'ar-08', fondsNo: '0077', orgName: '成都市生态环境局', orgType: '市级专业执法', inflowVolume2026: 1750, inflowFile2026: 8750, totalVolume: 38400, openVolume: 26800, digitalPages: 52500, reportStatus: '已汇总核实', submitDate: '2026-10-30', auditor: '马骏' },
  { id: 'ar-09', fondsNo: '0085', orgName: '成都市交通运输局', orgType: '市级公用交通', inflowVolume2026: 2450, inflowFile2026: 12250, totalVolume: 58900, openVolume: 41200, digitalPages: 73500, reportStatus: '初审复核中', submitDate: '2026-10-29', auditor: '孙继东' },
  { id: 'ar-10', fondsNo: '0092', orgName: '成都市卫生健康委员会', orgType: '市级卫健部门', inflowVolume2026: 2890, inflowFile2026: 14450, totalVolume: 64200, openVolume: 43800, digitalPages: 86700, reportStatus: '已上报国家局', submitDate: '2026-10-28', auditor: '郭瑞华' },
  { id: 'ar-11', fondsNo: '0104', orgName: '成都市应急管理局', orgType: '市级综合防灾', inflowVolume2026: 1620, inflowFile2026: 8100, totalVolume: 35100, openVolume: 22400, digitalPages: 48600, reportStatus: '已汇总核实', submitDate: '2026-10-27', auditor: '钱立峰' },
  { id: 'ar-12', fondsNo: '0118', orgName: '成都市审计局', orgType: '市级经济监督', inflowVolume2026: 1840, inflowFile2026: 11040, totalVolume: 41200, openVolume: 28900, digitalPages: 66240, reportStatus: '已上报国家局', submitDate: '2026-10-26', auditor: '何明远' },
];

/** 由年报清单推导机构类别、报送状态与审核人下拉选项（保持清单出现顺序） */
export function deriveAnnualReportFilterOptions(
  records: AnnualReportRecord[] = annualReports,
): AnnualReportFilterOptions {
  const unique = (values: string[]) => [...new Set(values)];
  return {
    orgTypes: unique(records.map((item) => item.orgType)),
    reportStatuses: unique(records.map((item) => item.reportStatus)),
    auditors: unique(records.map((item) => item.auditor)),
  };
}

/** 筛选后汇总：收进/馆藏/开放/数字化合计与三档报送状态家数随筛选联动 */
export function summarizeAnnualReports(
  filtered: AnnualReportRecord[],
  totalCount: number = annualReports.length,
): AnnualReportSummary {
  const sum = (pick: (item: AnnualReportRecord) => number) =>
    filtered.reduce((acc, item) => acc + pick(item), 0);
  const totalVolume = sum((item) => item.totalVolume);
  const openVolume = sum((item) => item.openVolume);
  const countByStatus = (status: AnnualReportRecord['reportStatus']) =>
    filtered.filter((item) => item.reportStatus === status).length;
  return {
    filteredCount: filtered.length,
    totalCount,
    inflowVolume: sum((item) => item.inflowVolume2026),
    inflowFiles: sum((item) => item.inflowFile2026),
    totalVolume,
    openVolume,
    openRatePct:
      totalVolume > 0 ? Math.round((openVolume / totalVolume) * 1000) / 10 : 0,
    digitalPages: sum((item) => item.digitalPages),
    reportedCount: countByStatus('已上报国家局'),
    verifiedCount: countByStatus('已汇总核实'),
    reviewingCount: countByStatus('初审复核中'),
  };
}
