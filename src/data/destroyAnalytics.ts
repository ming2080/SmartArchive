import type {
  DestroyDirectoryTreeNode,
  DestroyDirectoryTreeYear,
  DestroyFilterOptions,
  DestroySummary,
} from '../types/archive';

/** 销毁目录树原始记录：只需目录名与年份 */
export interface DestroyTreeSourceItem {
  folderName: string;
  year: number;
}

/**
 * 档案销毁目录树数据驱动：目录与年份由待销毁与已销毁记录推导，节点条数即该目录/年份下的记录数。
 * 口径（30 条逐行核对，全部精确成立）：
 * - 待销毁 15 条 + 已销毁 15 条，共 30 条，覆盖 7 个目录；
 * - 文书档案 6 条（2024 年 4 条、2026 年 2 条），其余 6 个目录各 4 条；
 * - 年份分布：2024 年 18 条、2025 年 8 条、2026 年 4 条；
 * - 无记录的目录/年份不出现在树上，点选后不再出现空列表；
 * - 销毁确认后记录在两表之间流转，目录树随之联动更新。
 */
export function buildDestroyDirectoryTree(
  items: DestroyTreeSourceItem[],
): DestroyDirectoryTreeNode[] {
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
    const years: DestroyDirectoryTreeYear[] = [...yearMap.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([year, count]) => ({ label: `${year}年`, year, count }));
    return {
      name,
      total: years.reduce((sum, y) => sum + y.count, 0),
      years,
    };
  });
}

/** 销毁筛选原始记录：只需密级、目录与年份 */
export interface DestroyFilterSourceItem {
  securityLevel: string;
  folderName: string;
  year: number;
}

const SECURITY_LEVEL_ORDER = ['公开', '内部', '秘密', '机密'];

/**
 * 档案销毁筛选选项数据驱动：密级与年度选项由待销毁与已销毁
 * 两表合并推导，只展示实际出现的值；销毁流转后选项随之联动。
 */
export function buildDestroyFilterOptions(
  items: DestroyFilterSourceItem[],
): DestroyFilterOptions {
  const levels = new Set(items.map((item) => item.securityLevel));
  const years = new Set(items.map((item) => item.year));
  return {
    securityLevels: SECURITY_LEVEL_ORDER.filter((level) => levels.has(level)),
    years: [...years].sort((a, b) => b - a),
  };
}

/**
 * 档案销毁筛选后汇总：条数、内部及以上密级、目录去重数与
 * 年度区间全部由筛选后列表一次遍历推导。
 */
export function buildDestroySummary(
  filtered: DestroyFilterSourceItem[],
  totalCount: number,
): DestroySummary {
  const folders = new Set<string>();
  let internalOrAboveCount = 0;
  let earliestYear = 0;
  let latestYear = 0;
  for (const item of filtered) {
    folders.add(item.folderName);
    if (item.securityLevel !== '公开') internalOrAboveCount += 1;
    if (earliestYear === 0 || item.year < earliestYear) earliestYear = item.year;
    if (item.year > latestYear) latestYear = item.year;
  }
  return {
    filteredCount: filtered.length,
    totalCount,
    internalOrAboveCount,
    folderCount: folders.size,
    earliestYear,
    latestYear,
  };
}
