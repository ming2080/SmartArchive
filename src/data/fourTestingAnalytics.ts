/**
 * 四性检测页数据驱动：检测记录与检测方案两处生成器、左侧档案类型
 * 列表、新建检测弹窗的方案下拉此前各手写一份选项清单，容易漂移。
 * 口径：
 * - 档案类型、档案库、检测人员、检测方案、方案名称、方案类型、
 *   创建责任人七份清单统一抽到本模块，两处生成器、左侧列表与
 *   新建弹窗共用同一份；
 * - 检测项目文案统一为 `共检测${规则数}项`，由 buildTestingItemSummary 推导；
 * - 新建检测记录的检测项数不再手写 12 项，改为按所选检测方案在
 *   方案列表中的规则数推导（方案列表中查不到时回落 12 项）；
 * - 左侧档案类型列表的条数徽标由检测记录推导，随新增/删除联动。
 */

/** 档案类型：与原两处生成器、左侧列表手写清单一致 */
export const FOUR_TESTING_ARCHIVE_TYPES: string[] = [
  '文书档案（文件）',
  '文书档案（盒/案卷）',
  '工程档案',
  '照片档案',
  '声像档案',
  '实物档案',
  '会计档案',
];

/** 档案库：与原检测记录生成器手写清单一致 */
export const FOUR_TESTING_VAULTS: string[] = [
  '成都市住建局机关档案库',
  '重点工程竣工档案库',
  '成都市文书案卷档案库',
  '市住建局照片图音档案库',
  '声像多媒体数字库房',
  '电子会计凭证专用档案库',
  '荣誉实物特藏档案库',
];

/** 检测人员：与原检测记录生成器手写清单一致 */
export const FOUR_TESTING_INSPECTORS: string[] = [
  '管理员',
  '李审核',
  '张工程师',
  '系统自动检测',
  '王音像',
  '赵档案',
];

/** 检测方案：与原检测记录生成器、新建弹窗手写清单一致 */
export const FOUR_TESTING_SCHEMES: string[] = [
  '文书归档检测方案',
  '工程竣工图纸四性强检',
  '文书案卷四性合规检测',
  '高清照片档案EXIF检测',
  '声像多媒体编码检测',
  '电子会计凭证验签检测',
  '党政机关公文格式与电子签章检测',
];

/** 方案名称：与原检测方案生成器手写清单一致 */
export const FOUR_TESTING_SCHEME_NAMES: string[] = [
  '文书档案提交检测',
  '文书档案归档检测',
  '文书案卷组卷四性强检方案',
  '重点建设工程竣工图纸强检方案',
  '高清照片档案EXIF与分辨率校验',
  '多媒体音视频通用编码规范检测',
  '实物荣誉档案三维数字清册检测',
  '电子会计凭证国密哈希完整性校验',
  '党政机关公文格式与电子签章检测',
  '地下管线3D三维矢量数据检测',
  '企业财税电子发票真实性实时复测',
  '历史珍贵黑白照片数字修复检测',
];

/** 方案类型：与原检测方案生成器手写清单一致 */
export const FOUR_TESTING_SCHEME_TYPES: string[] = [
  '通用方案',
  '全宗专用方案',
  '专项检测方案',
];

/** 创建责任人：与原检测方案生成器手写清单一致 */
export const FOUR_TESTING_CREATORS: string[] = [
  '系统管理员',
  '李审核',
  '张工程师',
  '管理员',
  '王音像',
  '赵档案',
];

/** 新建方案的默认规则数，与原手写 `共检测12项` 一致 */
export const FOUR_TESTING_DEFAULT_RULES_COUNT = 12;

/** 检测项目文案：`共检测${规则数}项` */
export function buildTestingItemSummary(rulesCount: number): string {
  return `共检测${rulesCount}项`;
}

/** 按方案名在方案列表中找规则数，查不到时回落默认值 */
export function resolveTestingRulesCount(
  schemes: Array<{ schemeName: string; rulesCount: number }>,
  schemeName: string,
  fallback: number = FOUR_TESTING_DEFAULT_RULES_COUNT,
): number {
  return schemes.find((scheme) => scheme.schemeName === schemeName)?.rulesCount ?? fallback;
}

/** 左侧档案类型列表的条数徽标：每类检测记录数由记录列表推导 */
export function buildArchiveTypeRecordCounts(
  records: Array<{ archiveType: string }>,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const type of FOUR_TESTING_ARCHIVE_TYPES) {
    counts[type] = 0;
  }
  for (const record of records) {
    if (record.archiveType in counts) {
      counts[record.archiveType] += 1;
    }
  }
  return counts;
}
