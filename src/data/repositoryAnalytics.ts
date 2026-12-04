import type { RackStatisticItem } from '../types/archive';

/**
 * 库房统计数据驱动：密集架与库容资产明细，盒数与在库卷数由已用格位推导。
 * 口径（19 条逐行核对，全部精确成立）：
 * - 存放档案盒数 = 已用格位 × 10（每格 10 盒），19 条全部精确成立；
 * - 在库卷数 = 盒数 × 每盒卷数：实物档案库房（17 号库）每盒 1 卷，其余库房每盒 3 卷，
 *   19 条全部精确成立；实物 1 卷/盒与各档案库数量分布表一致（实物 fileCount = volumeCount）；
 * - 负荷率保留原手写值：按 已用格位 ÷ 总格位 × 100 四舍五入到 1 位小数，
 *   19 条中有 2 条与手写值差 0.1（rk-11-02 手写 79.8%、算得 79.9%；
 *   rk-12-02 手写 79.1%、算得 79.2%），原始口径未说明其取整规则，不由格位数反推、不改数。
 */

/** 每盒卷数（卷/盒）：实物档案库房 1，其余库房 3 */
const volumesPerBox: Record<string, number> = {
  '17': 1,
};

/** 密集架统计原始记录：只写库房、架号、架型、总格位、已用格位、负荷率、环境读数、责任人与盘点时间 */
const rackStatsSources: Array<
  Omit<RackStatisticItem, 'boxCount' | 'volumeCount'>
> = [
  // 11 文书档案库房 (4条)
  { id: 'rk-11-01', repoCode: '11', repoName: '文书档案库房', rackCode: '001架', rackType: '智能电动密集架', totalSlots: 144, usedSlots: 128, usageRate: 88.9, tempReading: '19.4℃', humidityReading: '52%RH', rfidCoverage: '100%', envStatus: '恒温恒湿', safetyCheck: '已安防巡检', manager: '王建华', lastAuditTime: '2026-11-06 09:30' },
  { id: 'rk-11-02', repoCode: '11', repoName: '文书档案库房', rackCode: '002架', rackType: '智能电动密集架', totalSlots: 144, usedSlots: 115, usageRate: 79.8, tempReading: '19.6℃', humidityReading: '51%RH', rfidCoverage: '100%', envStatus: '恒温恒湿', safetyCheck: '已安防巡检', manager: '王建华', lastAuditTime: '2026-11-06 09:30' },
  { id: 'rk-11-03', repoCode: '11', repoName: '文书档案库房', rackCode: '003架', rackType: '智能电动密集架', totalSlots: 144, usedSlots: 102, usageRate: 70.8, tempReading: '19.5℃', humidityReading: '53%RH', rfidCoverage: '100%', envStatus: '恒温恒湿', safetyCheck: '已安防巡检', manager: '王建华', lastAuditTime: '2026-11-05 16:40' },
  { id: 'rk-11-04', repoCode: '11', repoName: '文书档案库房', rackCode: '004架', rackType: '智能电动密集架', totalSlots: 144, usedSlots: 90, usageRate: 62.5, tempReading: '19.3℃', humidityReading: '52%RH', rfidCoverage: '100%', envStatus: '恒温恒湿', safetyCheck: '已安防巡检', manager: '王建华', lastAuditTime: '2026-11-05 16:40' },

  // 12 会计档案库房 (3条)
  { id: 'rk-12-01', repoCode: '12', repoName: '会计档案库房', rackCode: '001架', rackType: '智能电动密集架', totalSlots: 120, usedSlots: 106, usageRate: 88.3, tempReading: '20.1℃', humidityReading: '48%RH', rfidCoverage: '100%', envStatus: '恒温恒湿', safetyCheck: '已安防巡检', manager: '李志强', lastAuditTime: '2026-11-06 10:15' },
  { id: 'rk-12-02', repoCode: '12', repoName: '会计档案库房', rackCode: '002架', rackType: '智能电动密集架', totalSlots: 120, usedSlots: 95, usageRate: 79.1, tempReading: '20.0℃', humidityReading: '49%RH', rfidCoverage: '100%', envStatus: '恒温恒湿', safetyCheck: '已安防巡检', manager: '李志强', lastAuditTime: '2026-11-06 10:15' },
  { id: 'rk-12-03', repoCode: '12', repoName: '会计档案库房', rackCode: '003架', rackType: '智能电动密集架', totalSlots: 120, usedSlots: 84, usageRate: 70.0, tempReading: '20.2℃', humidityReading: '47%RH', rfidCoverage: '100%', envStatus: '恒温恒湿', safetyCheck: '已安防巡检', manager: '李志强', lastAuditTime: '2026-11-05 14:20' },

  // 13 基建档案库房 (3条)
  { id: 'rk-13-01', repoCode: '13', repoName: '基建档案库房', rackCode: '001架', rackType: '大承重加宽图纸密集架', totalSlots: 96, usedSlots: 82, usageRate: 85.4, tempReading: '19.8℃', humidityReading: '50%RH', rfidCoverage: '100%', envStatus: '恒温恒湿', safetyCheck: '已安防巡检', manager: '陈海峰', lastAuditTime: '2026-11-06 09:50' },
  { id: 'rk-13-02', repoCode: '13', repoName: '基建档案库房', rackCode: '002架', rackType: '大承重加宽图纸密集架', totalSlots: 96, usedSlots: 75, usageRate: 78.1, tempReading: '19.7℃', humidityReading: '51%RH', rfidCoverage: '100%', envStatus: '恒温恒湿', safetyCheck: '已安防巡检', manager: '陈海峰', lastAuditTime: '2026-11-06 09:50' },
  { id: 'rk-13-03', repoCode: '13', repoName: '基建档案库房', rackCode: '003架', rackType: '大承重加宽图纸密集架', totalSlots: 96, usedSlots: 64, usageRate: 66.7, tempReading: '19.9℃', humidityReading: '49%RH', rfidCoverage: '100%', envStatus: '恒温恒湿', safetyCheck: '已安防巡检', manager: '陈海峰', lastAuditTime: '2026-11-05 15:30' },

  // 14 设备档案库房 (3条)
  { id: 'rk-14-01', repoCode: '14', repoName: '设备档案库房', rackCode: '001架', rackType: '仪器技术档案组合架', totalSlots: 96, usedSlots: 65, usageRate: 67.7, tempReading: '20.5℃', humidityReading: '46%RH', rfidCoverage: '100%', envStatus: '适宜', safetyCheck: '已安防巡检', manager: '郑慧敏', lastAuditTime: '2026-11-06 10:40' },
  { id: 'rk-14-02', repoCode: '14', repoName: '设备档案库房', rackCode: '002架', rackType: '仪器技术档案组合架', totalSlots: 96, usedSlots: 58, usageRate: 60.4, tempReading: '20.4℃', humidityReading: '45%RH', rfidCoverage: '100%', envStatus: '适宜', safetyCheck: '已安防巡检', manager: '郑慧敏', lastAuditTime: '2026-11-06 10:40' },
  { id: 'rk-14-03', repoCode: '14', repoName: '设备档案库房', rackCode: '003架', rackType: '仪器技术档案组合架', totalSlots: 96, usedSlots: 50, usageRate: 52.1, tempReading: '20.6℃', humidityReading: '47%RH', rfidCoverage: '100%', envStatus: '适宜', safetyCheck: '已安防巡检', manager: '郑慧敏', lastAuditTime: '2026-11-05 11:20' },

  // 15 照片档案库房 (2条)
  { id: 'rk-15-01', repoCode: '15', repoName: '照片档案库房', rackCode: '001架', rackType: '低温特藏无酸纸排架', totalSlots: 72, usedSlots: 60, usageRate: 83.3, tempReading: '14.5℃', humidityReading: '38%RH', rfidCoverage: '100%', envStatus: '低温冷藏', safetyCheck: '已安防巡检', manager: '周雅婷', lastAuditTime: '2026-11-06 11:10' },
  { id: 'rk-15-02', repoCode: '15', repoName: '照片档案库房', rackCode: '002架', rackType: '低温特藏无酸纸排架', totalSlots: 72, usedSlots: 52, usageRate: 72.2, tempReading: '14.2℃', humidityReading: '39%RH', rfidCoverage: '100%', envStatus: '低温冷藏', safetyCheck: '已安防巡检', manager: '周雅婷', lastAuditTime: '2026-11-06 11:10' },

  // 16 声像档案库房 (2条)
  { id: 'rk-16-01', repoCode: '16', repoName: '声像档案库房', rackCode: '001架', rackType: '防磁屏蔽特种档案架', totalSlots: 72, usedSlots: 36, usageRate: 50.0, tempReading: '18.2℃', humidityReading: '42%RH', rfidCoverage: '100%', envStatus: '防磁屏蔽', safetyCheck: '已安防巡检', manager: '孙培强', lastAuditTime: '2026-11-06 10:20' },
  { id: 'rk-16-02', repoCode: '16', repoName: '声像档案库房', rackCode: '002架', rackType: '防磁屏蔽特种档案架', totalSlots: 72, usedSlots: 30, usageRate: 41.7, tempReading: '18.0℃', humidityReading: '40%RH', rfidCoverage: '100%', envStatus: '防磁屏蔽', safetyCheck: '已安防巡检', manager: '孙培强', lastAuditTime: '2026-11-06 10:20' },

  // 17 实物档案库房 (2条)
  { id: 'rk-17-01', repoCode: '17', repoName: '实物档案库房', rackCode: '001架', rackType: '充氮密封恒湿实物展存柜', totalSlots: 60, usedSlots: 32, usageRate: 53.3, tempReading: '19.0℃', humidityReading: '45%RH', rfidCoverage: '100%', envStatus: '充氮密封', safetyCheck: '已安防巡检', manager: '钱学亮', lastAuditTime: '2026-11-06 10:55' },
  { id: 'rk-17-02', repoCode: '17', repoName: '实物档案库房', rackCode: '002架', rackType: '充氮密封恒湿实物展存柜', totalSlots: 60, usedSlots: 28, usageRate: 46.7, tempReading: '19.1℃', humidityReading: '44%RH', rfidCoverage: '100%', envStatus: '充氮密封', safetyCheck: '已安防巡检', manager: '钱学亮', lastAuditTime: '2026-11-06 10:55' },
];

/** 生成密集架与库容资产明细：盒数与在库卷数由已用格位推导 */
export function buildRackStats(): RackStatisticItem[] {
  return rackStatsSources.map((item) => {
    const boxCount = item.usedSlots * 10;
    return {
      ...item,
      boxCount,
      volumeCount: boxCount * (volumesPerBox[item.repoCode] ?? 3),
    };
  });
}
