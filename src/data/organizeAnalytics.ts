import type {
  OrganizeCategoryNode,
  OrganizeFilterOptions,
  OrganizeSummary,
  OrganizeTreeNode,
} from '../types/archive';

/** 档案整理原始记录：目录树、分类表、筛选与汇总只需这些字段 */
export interface OrganizeSourceItem {
  folderName: string;
  className: string;
  year: number;
  status: string;
  source: string;
  securityLevel: string;
  retention: string;
}

/**
 * 档案整理目录树数据驱动：目录与年份由文件与案卷两份清单合并推导，
 * 节点条数即两表合计记录数；无记录的年份（如写死的 2025 年）不再
 * 出现在树上，点选后不再出现空列表。新增/删除/归档后随清单联动。
 */
export function buildOrganizeDirectoryTree(
  items: OrganizeSourceItem[],
): OrganizeTreeNode[] {
  const folderOrder: string[] = [];
  const folderMap = new Map<string, Map<number, number>>();
  for (const item of items) {
    if (!folderMap.has(item.folderName)) {
      folderMap.set(item.folderName, new Map());
      folderOrder.push(item.folderName);
    }
    const yearMap = folderMap.get(item.folderName)!;
    yearMap.set(item.year, (yearMap.get(item.year) ?? 0) + 1);
  }
  return folderOrder.map((name) => {
    const yearMap = folderMap.get(name)!;
    const years = [...yearMap.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([year, count]) => ({ label: `${year}年`, count }));
    return { name, total: years.reduce((sum, y) => sum + y.count, 0), years };
  });
}

/** 档案整理分类表数据驱动：分类与条数由文件与案卷两份清单合并推导 */
export function buildOrganizeCategories(
  items: OrganizeSourceItem[],
): OrganizeCategoryNode[] {
  const order: string[] = [];
  const counts = new Map<string, number>();
  for (const item of items) {
    if (!counts.has(item.className)) order.push(item.className);
    counts.set(item.className, (counts.get(item.className) ?? 0) + 1);
  }
  return order.map((name) => ({ name, count: counts.get(name)! }));
}

const STATUS_ORDER = ['整编中', '已编件号', '已编目', '已退回', '已归档'];
const SOURCE_ORDER = ['OA归档文件', '电子文件登记', '工程审批系统', '接口采集', '离线EEP包'];
const SECURITY_ORDER = ['公开', '内部', '秘密', '机密'];
const RETENTION_ORDER = ['永久', '30年', '10年'];

const pickInOrder = (order: string[], values: Set<string>) => [
  ...order.filter((value) => values.has(value)),
  ...[...values].filter((value) => !order.includes(value)),
];

/**
 * 档案整理筛选选项数据驱动：状态、来源、密级与保管期限选项由
 * 当前页签清单实际出现的值推导，切换页签后选项随该表联动。
 */
export function buildOrganizeFilterOptions(
  items: OrganizeSourceItem[],
): OrganizeFilterOptions {
  return {
    statuses: pickInOrder(STATUS_ORDER, new Set(items.map((i) => i.status))),
    sources: pickInOrder(SOURCE_ORDER, new Set(items.map((i) => i.source))),
    securityLevels: pickInOrder(
      SECURITY_ORDER,
      new Set(items.map((i) => i.securityLevel)),
    ),
    retentions: pickInOrder(
      RETENTION_ORDER,
      new Set(items.map((i) => i.retention)),
    ),
  };
}

/**
 * 档案整理筛选后汇总：条数、整编中/已归档、内部及以上密级与
 * 目录/分类去重数全部由筛选后列表一次遍历推导。
 */
export function buildOrganizeSummary(
  filtered: OrganizeSourceItem[],
  totalCount: number,
): OrganizeSummary {
  const folders = new Set<string>();
  const categories = new Set<string>();
  let organizingCount = 0;
  let archivedCount = 0;
  let internalOrAboveCount = 0;
  for (const item of filtered) {
    folders.add(item.folderName);
    categories.add(item.className);
    if (item.status === '整编中') organizingCount += 1;
    if (item.status === '已归档') archivedCount += 1;
    if (item.securityLevel !== '公开') internalOrAboveCount += 1;
  }
  return {
    filteredCount: filtered.length,
    totalCount,
    organizingCount,
    archivedCount,
    internalOrAboveCount,
    folderCount: folders.size,
    categoryCount: categories.size,
  };
}
