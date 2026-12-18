import type {
  InflowCategoryOption,
  InflowFileItem,
  InflowFilterOptions,
  InflowSummary,
  InflowTreeNode,
  InflowVolumeItem,
} from '../types/archive';

/**
 * 档案收集页数据驱动：左侧目录树、分类表、状态 / 来源筛选选项与
 * 筛选后汇总统一由文件、案卷两份清单推导，不再在页面里各写一份。
 * 口径：
 * - 目录树：目录按原固定次序（数据中新增的目录排在后面），年份降序，
 *   节点条数为文件 + 案卷合计，随新增 / 复制 / 删除实时联动；
 * - 分类表：分类按原固定次序并保留括注，条数为两清单合计；
 * - 状态 / 来源：文件与案卷两页签各一份，按业务固定次序，
 *   只保留该清单中实际出现的取值；
 * - 汇总：对筛选后的两份清单计数，待提交与组卷完成合并为待处理。
 */

type InflowItem = InflowFileItem | InflowVolumeItem;

const FOLDER_ORDER = [
  '文书档案',
  '会计档案',
  '基建工程档案',
  '设备设施档案',
  '照片图音档案',
  '声像电子档案',
  '实物荣誉档案',
];

const CATEGORY_NOTES: Array<[string, string]> = [
  ['党群工作', '党务信息'],
  ['行政管理', '公文发文'],
  ['经营管理', '招投标卷'],
  ['生产技术管理', '技术文件'],
  ['财务审计', '会计凭证'],
  ['人力资源管理', '社保名册'],
];

const STATUS_ORDER = ['收集中', '待提交', '组卷完成', '已提交', '已审查'];
const SOURCE_ORDER = [
  'OA归档文件',
  '电子文件登记',
  '工程审批系统',
  '接口采集',
  '离线EEP包',
];

function orderedPresent(values: string[], order: string[]): string[] {
  const present = new Set(values);
  const known = order.filter((value) => present.has(value));
  const extra = [...present].filter((value) => !order.includes(value));
  return [...known, ...extra];
}

/** 由文件与案卷清单推导左侧目录树（含各节点条数） */
export function buildInflowTree(
  files: InflowFileItem[],
  volumes: InflowVolumeItem[],
): InflowTreeNode[] {
  const items: InflowItem[] = [...files, ...volumes];
  return orderedPresent(
    items.map((item) => item.folderName),
    FOLDER_ORDER,
  ).map((name) => {
    const inFolder = items.filter((item) => item.folderName === name);
    const years = [...new Set(inFolder.map((item) => item.year))]
      .sort((a, b) => b - a)
      .map((year) => ({
        label: `${year}年`,
        count: inFolder.filter((item) => item.year === year).length,
      }));
    return { name, total: inFolder.length, years };
  });
}

/** 由文件与案卷清单推导分类表选项（含各分类条数） */
export function buildInflowCategories(
  files: InflowFileItem[],
  volumes: InflowVolumeItem[],
): InflowCategoryOption[] {
  const items: InflowItem[] = [...files, ...volumes];
  const known = CATEGORY_NOTES.map(([name, note]) => ({
    label: `${name}（${note}）`,
    count: items.filter((item) => item.className === name).length,
  }));
  const extraNames = orderedPresent(
    items.map((item) => item.className),
    CATEGORY_NOTES.map(([name]) => name),
  ).filter((name) => !CATEGORY_NOTES.some(([knownName]) => knownName === name));
  const extra = extraNames.map((name) => ({
    label: name,
    count: items.filter((item) => item.className === name).length,
  }));
  return [{ label: '全部分类', count: items.length }, ...known, ...extra];
}

/** 由两份清单推导状态 / 来源筛选选项（两页签各一份） */
export function buildInflowFilterOptions(
  files: InflowFileItem[],
  volumes: InflowVolumeItem[],
): InflowFilterOptions {
  return {
    fileStatuses: orderedPresent(files.map((item) => item.status), STATUS_ORDER),
    volumeStatuses: orderedPresent(volumes.map((item) => item.status), STATUS_ORDER),
    fileSources: orderedPresent(files.map((item) => item.source), SOURCE_ORDER),
    volumeSources: orderedPresent(volumes.map((item) => item.source), SOURCE_ORDER),
  };
}

/** 对筛选后的两份清单做汇总计数 */
export function summarizeInflow(
  files: InflowFileItem[],
  volumes: InflowVolumeItem[],
): InflowSummary {
  const items: InflowItem[] = [...files, ...volumes];
  const countByStatus = (status: string) =>
    items.filter((item) => item.status === status).length;
  return {
    fileCount: files.length,
    volumeCount: volumes.length,
    collectingCount: countByStatus('收集中'),
    awaitingCount: countByStatus('待提交') + countByStatus('组卷完成'),
    submittedCount: countByStatus('已提交'),
    reviewedCount: countByStatus('已审查'),
  };
}
