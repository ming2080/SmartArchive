import type {
  ResearchTreeTopic,
  ResearchTreeYear,
} from '../types/archive';

/** 专题编研原始记录：只需专题、年份与发布状态 */
export interface ResearchTreeSourceItem {
  topic: string;
  year: number;
  publishStatus: '已发布' | '未发布';
}

/** 专题展示顺序，与原页面左侧树顺序一致 */
const TOPIC_ORDER = ['大事记', '重点项目', '机构沿革'];

/**
 * 专题编研左侧专题树数据驱动：专题与年份由专题编研记录推导，节点条数即
 * 该专题/年份下的记录数，已发布数随记录发布状态联动更新。
 * 口径（28 条逐行核对，全部精确成立）：
 * - 专题编研共 28 条：大事记 11 条、重点项目 9 条、机构沿革 8 条；
 * - 已发布 16 条、未发布 12 条；
 * - 大事记：2026 年 5 条（已发布 3 条）、2025 年 4 条（已发布 2 条）、2024 年 2 条（已发布 1 条）；
 * - 重点项目：2026 年 4 条（已发布 2 条）、2025 年 3 条（已发布 2 条）、2024 年 2 条（已发布 1 条）；
 * - 机构沿革：2026 年 3 条（已发布 2 条）、2025 年 3 条（已发布 2 条）、2024 年 2 条（已发布 1 条）；
 * - 无记录的专题/年份不出现在树上，点选后不再出现空列表；
 * - 导入、移除、发布、撤销发布后专题树随之联动更新。
 */
export function buildResearchTree(
  items: ResearchTreeSourceItem[],
): ResearchTreeTopic[] {
  return TOPIC_ORDER.map((name) => {
    const topicItems = items.filter((item) => item.topic === name);
    const yearMap = new Map<number, { total: number; published: number }>();
    for (const item of topicItems) {
      const entry = yearMap.get(item.year) ?? { total: 0, published: 0 };
      entry.total += 1;
      if (item.publishStatus === '已发布') entry.published += 1;
      yearMap.set(item.year, entry);
    }
    const years: ResearchTreeYear[] = [...yearMap.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([year, counts]) => ({
        label: `${year}年`,
        year,
        total: counts.total,
        published: counts.published,
      }));
    return {
      name,
      total: topicItems.length,
      published: topicItems.filter((item) => item.publishStatus === '已发布')
        .length,
      years,
    };
  }).filter((topic) => topic.total > 0);
}
