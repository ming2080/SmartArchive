import type { ArchiveCatalogRecord, CatalogSearchItem } from '../types/archive';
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
 */

/** 门类筛选签：与借阅统计同一映射的 5 个门类 */
export const CATALOG_CATEGORIES: string[] = [
  '文书档案',
  '财务与会计档案',
  '科技与基建档案',
  '声像与照片档案',
  '其他门类档案',
];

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
