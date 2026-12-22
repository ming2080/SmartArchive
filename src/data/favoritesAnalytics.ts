import type {
  ArchiveCatalogRecord,
  MyFavoriteFilterOptions,
  MyFavoriteItem,
  MyFavoritesSummary,
} from '../types/archive';
import { categoryOf } from './borrowAnalytics';

/**
 * 我的收藏数据驱动：收藏列表由共享档案目录推导，不再手写。
 * 口径：
 * - 收藏范围 = 档案目录中形成时间最近的 11 条记录，按形成时间倒序、
 *   档号倒序取前 11 条，与原手写列表 11 条一致；
 * - 全宗号、档号、题名、密级、保管期限由目录记录直接取用；
 * - 档案状态均为 档案馆（目录记录均为在馆档案）；
 * - 年度取形成时间的年份；收藏时间取形成日期（目录记录只有日期，
 *   无收藏时刻，不补写时刻）；
 * - 门类由档号中段映射（与借阅统计同一映射）；
 * - 档案形态由载体类型映射：电子文件为 电子，纸质副本为 实体，
 *   音视频为 实体、电子；
 * - 目录记录未含发文字号与档案级别，两项记为 ---（与我的借阅页
 *   未关联字段记 --- 的口径一致），本页不再展示手写文号。
 */

/** 载体类型到档案形态的映射 */
const CARRIER_MEDIUM: Record<ArchiveCatalogRecord['carrierType'], string> = {
  电子文件: '电子',
  纸质副本: '实体',
  音视频: '实体、电子',
};

/** 收藏条数，与原手写列表一致 */
const FAVORITE_COUNT = 11;

/** 生成我的收藏列表：形成时间最近的 11 条目录记录 */
export function buildMyFavorites(
  catalogs: ArchiveCatalogRecord[],
): MyFavoriteItem[] {
  return [...catalogs]
    .sort(
      (a, b) =>
        b.creationTime.localeCompare(a.creationTime) ||
        b.archiveRefCode.localeCompare(a.archiveRefCode),
    )
    .slice(0, FAVORITE_COUNT)
    .map((item) => ({
      id: `fav-${item.id}`,
      status: '档案馆',
      fondsNo: item.fondsNo,
      year: item.creationTime.slice(0, 4),
      archiveNo: item.archiveRefCode,
      title: item.title,
      security: item.securityLevel,
      retention: item.retentionPeriod,
      docNo: '---',
      starTime: item.creationTime,
      category: categoryOf(item.archiveRefCode),
      level: '---',
      medium: CARRIER_MEDIUM[item.carrierType],
    }));
}

/** 密级展示顺序，未列出的取值排在后面按名称排序 */
const SECURITY_ORDER = ['公开', '内部', '秘密', '机密'];

/** 保管期限排序权重：永久最前，其余按年限倒序，未识别的排最后 */
function retentionRank(retention: string): number {
  if (retention === '永久') return Number.MAX_SAFE_INTEGER;
  const years = Number(retention.match(/\d+/)?.[0] ?? 0);
  return years;
}

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, 'zh-CN'));
}

/** 高级检索下拉选项由当前收藏列表推导，移出收藏后自动收缩 */
export function buildMyFavoriteFilterOptions(
  favorites: MyFavoriteItem[],
): MyFavoriteFilterOptions {
  return {
    years: uniqueSorted(favorites.map((item) => item.year)).reverse(),
    securities: uniqueSorted(favorites.map((item) => item.security)).sort(
      (a, b) =>
        (SECURITY_ORDER.indexOf(a) === -1 ? SECURITY_ORDER.length : SECURITY_ORDER.indexOf(a)) -
        (SECURITY_ORDER.indexOf(b) === -1 ? SECURITY_ORDER.length : SECURITY_ORDER.indexOf(b)),
    ),
    retentions: uniqueSorted(favorites.map((item) => item.retention)).sort(
      (a, b) => retentionRank(b) - retentionRank(a),
    ),
    categories: uniqueSorted(favorites.map((item) => item.category)),
    fondsNos: uniqueSorted(favorites.map((item) => item.fondsNo)),
  };
}

/** 筛选后汇总：涉密、永久保管、门类与全宗去重数、年度区间随筛选联动 */
export function summarizeMyFavorites(
  filtered: MyFavoriteItem[],
  totalCount: number,
): MyFavoritesSummary {
  const years = filtered.map((item) => item.year).sort();
  return {
    filteredCount: filtered.length,
    totalCount,
    classifiedCount: filtered.filter(
      (item) => item.security === '秘密' || item.security === '机密',
    ).length,
    permanentCount: filtered.filter((item) => item.retention === '永久').length,
    categoryCount: new Set(filtered.map((item) => item.category)).size,
    fondsCount: new Set(filtered.map((item) => item.fondsNo)).size,
    earliestYear: years[0] ?? '---',
    latestYear: years[years.length - 1] ?? '---',
  };
}
