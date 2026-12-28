import type {
  ArchiveCatalogRecord,
  CatalogCategoryCount,
  CatalogFilterOptions,
  CatalogFondsOption,
  CatalogSearchItem,
  CatalogSummary,
} from '../types/archive';
import { categoryOf } from './borrowAnalytics';

/**
 * 条目检索数据驱动：检索结果数据集由共享档案目录推导，不再手写。
 * 口径：
 * - 数据集 = 共享档案目录全部 30 条记录，按形成时间倒序、档号倒序
 *   （与我的收藏同一排序口径）；
 * - 文件题名、文件档号、责任者、密级、保管期限、成文日期由目录记录
 *   直接取用；年度取形成时间的年份；
 * - 文号：目录记录未含发文字号，记为 ---（与我的收藏页同一口径），
 *   导出 CSV 的文号列随之显示 ---，关键词检索仍可按题名、档号、年度匹配；
 * - 门类：由档号中段映射（与借阅统计、我的收藏同一映射 categoryOf）：
 *   WS 文书档案、CW 财务与会计档案、KJ 科技与基建档案、YX / ZP 声像与
 *   照片档案，未列入映射的档号段归入其他门类档案；本页门类筛选签改用
 *   该映射的 5 个门类（文书 8、财务与会计 6、科技与基建 4、声像与照片 3、
 *   其他 9，共 30 条）；
 * - 层级：目录记录未含文件 / 案卷层级信息，本页不再按文件 / 案卷层级
 *   筛选，二级层级筛选签移除；
 * - 条目 id 沿用目录记录 id（cat-xxx），选中与收藏状态按该 id 关联。
 * - 全宗下拉：首页与结果页两处下拉共用 CATALOG_FONDS_OPTIONS（此前两处
 *   各写一份，且结果页只列 3 个全宗、首页列 6 个，现统一为同一份 6 个）；
 * - 最近检索历史：初始 5 条由共享档案目录推导——取与检索结果集同一排序
 *   的前 5 条记录，各取前 2 个关键词以逗号拼接（如 智能交通,竣工验收），
 *   不再手写；用户执行新检索后仍按原有逻辑滚动更新（最多 5 条）。
 */

/** 门类筛选签：与借阅统计同一映射的 5 个门类 */
export const CATALOG_CATEGORIES: string[] = [
  '文书档案',
  '财务与会计档案',
  '科技与基建档案',
  '声像与照片档案',
  '其他门类档案',
];

/** 全宗下拉选项：首页与结果页两处下拉共用同一份 */
export const CATALOG_FONDS_OPTIONS: CatalogFondsOption[] = [
  { value: '成都市住房和城乡建设局全宗', label: '成都市住房和城乡建设局全宗' },
  { value: '成都市交通运输局全宗', label: '成都市交通运输局全宗 (F012)' },
  { value: '成都市国资委全宗', label: '成都市国资委全宗 (F008)' },
  { value: '成都市行政审批局全宗', label: '成都市行政审批局全宗 (F003)' },
  { value: '成都市发改委全宗', label: '成都市发改委全宗 (F004)' },
  { value: '成都市大数据政务局全宗', label: '成都市大数据政务局全宗 (F002)' },
];

/** 生成最近检索历史初始值：与检索结果集同一排序的前 5 条记录，各取前 2 个关键词拼接 */
export function buildInitialSearchHistory(
  catalogs: ArchiveCatalogRecord[],
): string[] {
  return [...catalogs]
    .sort(
      (a, b) =>
        b.creationTime.localeCompare(a.creationTime) ||
        b.archiveRefCode.localeCompare(a.archiveRefCode),
    )
    .slice(0, 5)
    .map((item) => item.keywords.slice(0, 2).join(','));
}

/** 生成条目检索数据集：共享档案目录全部记录，按形成时间倒序、档号倒序 */
export function buildCatalogSearchDataset(
  catalogs: ArchiveCatalogRecord[],
): CatalogSearchItem[] {
  return [...catalogs]
    .sort(
      (a, b) =>
        b.creationTime.localeCompare(a.creationTime) ||
        b.archiveRefCode.localeCompare(a.archiveRefCode),
    )
    .map((item) => ({
      id: item.id,
      title: item.title,
      year: Number(item.creationTime.slice(0, 4)),
      archiveRefCode: item.archiveRefCode,
      docNo: '---',
      securityLevel: item.securityLevel,
      retentionPeriod: item.retentionPeriod,
      category: categoryOf(item.archiveRefCode),
      author: item.author,
      creationDate: item.creationTime,
    }));
}

const SECURITY_ORDER = ['公开', '内部', '秘密', '机密'];
const RETENTION_ORDER = ['永久', '30年', '10年'];

/** 结果页筛选下拉选项：密级、保管期限按固定序只列数据集中实际出现的，年度降序 */
export function buildCatalogFilterOptions(
  dataset: CatalogSearchItem[],
): CatalogFilterOptions {
  return {
    securityLevels: SECURITY_ORDER.filter((level) =>
      dataset.some((item) => item.securityLevel === level),
    ),
    retentionPeriods: RETENTION_ORDER.filter((period) =>
      dataset.some((item) => item.retentionPeriod === period),
    ),
    years: Array.from(new Set(dataset.map((item) => item.year))).sort(
      (a, b) => b - a,
    ),
  };
}

/** 门类筛选签条数：入参为已按关键词、密级、保管期限与年度筛选的条目 */
export function buildCatalogCategoryCounts(
  items: CatalogSearchItem[],
): CatalogCategoryCount[] {
  return CATALOG_CATEGORIES.map((category) => ({
    category,
    count: items.filter((item) => item.category === category).length,
  }));
}

/** 筛选后汇总：涉密、永久保管、门类与责任者去重数、年度区间随筛选联动 */
export function buildCatalogSummary(
  filtered: CatalogSearchItem[],
  totalCount: number,
): CatalogSummary {
  const years = filtered.map((item) => item.year);
  return {
    filteredCount: filtered.length,
    totalCount,
    classifiedCount: filtered.filter(
      (item) => item.securityLevel === '秘密' || item.securityLevel === '机密',
    ).length,
    permanentCount: filtered.filter((item) => item.retentionPeriod === '永久')
      .length,
    categoryCount: new Set(filtered.map((item) => item.category)).size,
    authorCount: new Set(filtered.map((item) => item.author)).size,
    earliestYear: years.length ? Math.min(...years) : 0,
    latestYear: years.length ? Math.max(...years) : 0,
  };
}
