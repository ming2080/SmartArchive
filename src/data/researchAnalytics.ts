import type {
  ResearchFilterOptions,
  ResearchPublishChannelOption,
  ResearchSummary,
  ResearchTreeTopic,
  ResearchTreeYear,
  TopicArchiveItem,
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


/** 发布渠道配置：发布弹窗选项抽离为配置，筛选渠道顺序与之对齐 */
export const RESEARCH_PUBLISH_CHANNELS: ResearchPublishChannelOption[] = [
  { value: '档案馆编研专刊', label: '档案馆编研专刊 (内网电子刊)' },
  { value: '政务内网编研共享', label: '政务内网编研共享 (局机关全员可读)' },
  { value: '门户网站专题专栏', label: '门户网站专题专栏 (政务公开合规版面)' },
];

/** 按规范顺序保留清单中实际出现的值，未知值按出现顺序附后 */
function orderedPresent(
  values: string[],
  order: string[],
): string[] {
  const present = [...new Set(values)];
  return [
    ...order.filter((value) => present.includes(value)),
    ...present.filter((value) => !order.includes(value)),
  ];
}

/**
 * 专题编研筛选选项推导：年度、发布状态、密级、保管期限与发布渠道
 * 全部由当前编研清单去重推导，高级检索弹窗与筛选条共用同一份，
 * 导入/移除/发布/撤销后下拉自动跟上，不再写死。
 */
export function deriveResearchFilterOptions(
  items: TopicArchiveItem[],
): ResearchFilterOptions {
  return {
    years: [...new Set(items.map((item) => item.year))].sort((a, b) => b - a),
    publishStatuses: orderedPresent(
      items.map((item) => item.publishStatus),
      ['已发布', '未发布'],
    ),
    securityLevels: orderedPresent(
      items.map((item) => item.securityLevel),
      ['公开', '内部', '秘密', '机密'],
    ),
    retentions: orderedPresent(
      items.map((item) => item.retention),
      ['永久', '30年', '10年'],
    ),
    publishChannels: orderedPresent(
      items.flatMap((item) =>
        item.publishChannel ? [item.publishChannel] : [],
      ),
      RESEARCH_PUBLISH_CHANNELS.map((channel) => channel.value),
    ),
  };
}

/** 筛选后汇总：发布占比、专题/渠道去重数与内部及以上、永久保管条数随筛选联动 */
export function summarizeResearchArchives(
  filtered: TopicArchiveItem[],
  totalCount: number,
): ResearchSummary {
  const publishedCount = filtered.filter(
    (item) => item.publishStatus === '已发布',
  ).length;
  return {
    filteredCount: filtered.length,
    totalCount,
    publishedCount,
    unpublishedCount: filtered.length - publishedCount,
    publishRatePct:
      filtered.length > 0
        ? Math.round((publishedCount / filtered.length) * 1000) / 10
        : 0,
    topicCount: new Set(filtered.map((item) => item.topic)).size,
    internalOrAboveCount: filtered.filter(
      (item) => item.securityLevel !== '公开',
    ).length,
    permanentCount: filtered.filter((item) => item.retention === '永久')
      .length,
    channelCount: new Set(
      filtered.flatMap((item) =>
        item.publishChannel ? [item.publishChannel] : [],
      ),
    ).size,
  };
}
