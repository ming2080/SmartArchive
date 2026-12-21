import type {
  ManageCategoryOption,
  ManageFileItem,
  ManageFilterOptions,
  ManageSummary,
  ManageTreeNode,
  ManageVolumeItem,
} from '../types/archive';

/**
 * 档案管理页数据驱动：左侧目录树、分类表、状态 / 保管期限筛选选项与
 * 筛选后汇总统一由文件、案卷两份清单推导，不再在页面里各写一份。
 * 口径：
 * - 目录树：目录按原固定次序（数据中新增的目录排在后面），年份降序，
 *   节点条数为文件 + 案卷合计，随新增 / 复制 / 删除实时联动；
 * - 分类表：分类按原固定次序并保留括注，条数为两清单合计；
 * - 状态：文件与案卷两页签各一份，按业务固定次序，只保留实际出现的取值；
 *   保管期限两页签共用一份（永久 / 30年 / 10年）；
 * - 汇总：对筛选后的两份清单计数，待期满鉴定与鉴定预备合并为待鉴定。
 */

type ManageItem = ManageFileItem | ManageVolumeItem;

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

const FILE_STATUS_ORDER = [
  '在档保管',
  '待期满鉴定',
  '四性检测合格',
  '已归档盘点',
  '转交中',
  '借阅锁定',
];
const VOLUME_STATUS_ORDER = ['在档保管', '卷内已盘点', '鉴定预备', '四性复测通过'];
const RETENTION_ORDER = ['永久', '30年', '10年'];

function orderedPresent(values: string[], order: string[]): string[] {
  const present = new Set(values);
  const known = order.filter((value) => present.has(value));
  const extra = [...present].filter((value) => !order.includes(value));
  return [...known, ...extra];
}

/** 由文件与案卷清单推导左侧目录树（含各节点条数） */
export function buildManageTree(
  files: ManageFileItem[],
  volumes: ManageVolumeItem[],
): ManageTreeNode[] {
  const items: ManageItem[] = [...files, ...volumes];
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
export function buildManageCategories(
  files: ManageFileItem[],
  volumes: ManageVolumeItem[],
): ManageCategoryOption[] {
  const items: ManageItem[] = [...files, ...volumes];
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

/** 由两份清单推导状态 / 保管期限筛选选项 */
export function buildManageFilterOptions(
  files: ManageFileItem[],
  volumes: ManageVolumeItem[],
): ManageFilterOptions {
  const items: ManageItem[] = [...files, ...volumes];
  return {
    fileStatuses: orderedPresent(files.map((item) => item.status), FILE_STATUS_ORDER),
    volumeStatuses: orderedPresent(
      volumes.map((item) => item.status),
      VOLUME_STATUS_ORDER,
    ),
    retentions: orderedPresent(items.map((item) => item.retention), RETENTION_ORDER),
  };
}

/** 对筛选后的两份清单做汇总计数 */
export function summarizeManage(
  files: ManageFileItem[],
  volumes: ManageVolumeItem[],
): ManageSummary {
  const items: ManageItem[] = [...files, ...volumes];
  const countByStatus = (status: string) =>
    items.filter((item) => item.status === status).length;
  return {
    fileCount: files.length,
    volumeCount: volumes.length,
    permanentCount: items.filter((item) => item.retention === '永久').length,
    classifiedCount: items.filter(
      (item) => item.securityLevel === '秘密' || item.securityLevel === '机密',
    ).length,
    pendingCount: countByStatus('待期满鉴定') + countByStatus('鉴定预备'),
    lockedCount: countByStatus('借阅锁定') + countByStatus('转交中'),
    volumePageCount: volumes.reduce((sum, item) => sum + item.pageCount, 0),
    volumeFileCount: volumes.reduce((sum, item) => sum + item.fileCount, 0),
  };
}
