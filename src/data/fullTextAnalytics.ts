import type { FullTextFilterOptions, FullTextRecord } from '../types/archive';

/**
 * 全文检索页数据驱动：全宗 / 档案类型 / 保管期限 / 密级四组筛选选项
 * 统一由全文数据集推导，首页与结果页两处下拉共用同一份，不再各写一份。
 * 口径：
 * - 全宗：数据集全部 11 个全宗按首现顺序（此前两处下拉各写一份且只列
 *   前 6 个，水务、生态、市场监管、经信、商务 5 个全宗选不到）；
 * - 档案类型：按首现顺序（文书 / 工程 / 科技 / 会计）；
 * - 保管期限、密级：按业务固定次序，只保留数据集中实际出现的取值
 *   （永久 / 30年 / 10年；公开 / 内部 / 秘密 / 机密），与原下拉次序一致；
 * - 全宗下拉默认值取推导出的第一个全宗（成都市住房和城乡建设局全宗），
 *   与原默认一致；筛选与检索逻辑不变。
 */

const RETENTION_ORDER: string[] = ['永久', '30年', '10年'];
const SECURITY_ORDER: string[] = ['公开', '内部', '秘密', '机密'];

/** 按首现顺序去重 */
function uniqueInOrder(values: string[]): string[] {
  return [...new Set(values)];
}

/** 由全文数据集推导四组筛选选项 */
export function buildFullTextFilterOptions(
  records: FullTextRecord[],
): FullTextFilterOptions {
  const present = (pick: (record: FullTextRecord) => string) =>
    new Set(records.map(pick));
  const retentions = present((record) => record.retentionPeriod);
  const securities = present((record) => record.securityLevel);
  return {
    fondsNames: uniqueInOrder(records.map((record) => record.fondsName)),
    archiveTypes: uniqueInOrder(records.map((record) => record.archiveType)),
    retentionPeriods: RETENTION_ORDER.filter((value) => retentions.has(value)),
    securityLevels: SECURITY_ORDER.filter((value) => securities.has(value)),
  };
}
