import type { ArchiveCatalogRecord, MyFavoriteItem } from '../types/archive';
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
