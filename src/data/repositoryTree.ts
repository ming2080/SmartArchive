import type { RepoTreeNode } from '../types/archive';

/**
 * 库房管理页左侧库房树数据驱动：7 个库房节点抽离为数据模块，
 * 库房总数与档案架/格位/盒数汇总由节点数据推导。
 */
export const repoTreeNodes: RepoTreeNode[] = [
  {
    id: 'repo-11',
    repoCode: '11',
    name: '文书档案库房',
    fullName: '文书档案库房（编号11）',
    shortName: '文书库房',
    categoryLabel: '文书档案',
    manager: '王建华',
    remarks: '恒温恒湿特种纸质公文库房，配备微环境传感器及七氟丙烷气体灭火系统',
    totalRacks: 16,
    totalGrids: 480,
    totalBoxes: 8640,
    storedCount: '420,800 卷',
  },
  {
    id: 'repo-12',
    repoCode: '12',
    name: '会计档案库房',
    fullName: '会计档案库房（编号12）',
    shortName: '会计库房',
    categoryLabel: '会计档案',
    manager: '李志强',
    remarks: '财务凭证、年度审计报告、收支流水账簿专用库区，独立排架密集柜，配置全自动除湿机组',
    totalRacks: 14,
    totalGrids: 420,
    totalBoxes: 6200,
    storedCount: '180,200 卷',
  },
  {
    id: 'repo-13',
    repoCode: '13',
    name: '基建档案库房',
    fullName: '基建档案库房（编号13）',
    shortName: '基建库房',
    categoryLabel: '基建档案',
    manager: '陈海峰',
    remarks: '重大工程竣工图纸、科技规划蓝图平放柜库区，避光恒湿，防震防虫专用储藏',
    totalRacks: 20,
    totalGrids: 600,
    totalBoxes: 9500,
    storedCount: '241,000 卷',
  },
  {
    id: 'repo-14',
    repoCode: '14',
    name: '设备档案库房',
    fullName: '设备档案库房（编号14）',
    shortName: '设备库房',
    categoryLabel: '设备档案',
    manager: '郑慧敏',
    remarks: '机电仪器设备说明书、PLC智能控制系统电气图样与特种设备检验合格资质留存库',
    totalRacks: 10,
    totalGrids: 300,
    totalBoxes: 3800,
    storedCount: '95,000 卷',
  },
  {
    id: 'repo-15',
    repoCode: '15',
    name: '照片档案库房',
    fullName: '照片档案库房（编号15）',
    shortName: '照片库房',
    categoryLabel: '照片档案',
    manager: '周雅婷',
    remarks: '特种低温防酸冷柜运行，恒定控制在15°C/35%RH，专用无酸纸袋保护珍贵历史照片原底',
    totalRacks: 8,
    totalGrids: 240,
    totalBoxes: 4200,
    storedCount: '310,500 张',
  },
  {
    id: 'repo-16',
    repoCode: '16',
    name: '声像档案库房',
    fullName: '声像档案库房（编号16）',
    shortName: '声像库房',
    categoryLabel: '声像档案',
    manager: '孙培强',
    remarks: '专业防磁屏蔽机柜库区，电磁屏蔽效能达到国家B级标准，恒温避光储藏磁带、光盘及数字硬盘',
    totalRacks: 8,
    totalGrids: 240,
    totalBoxes: 2600,
    storedCount: '42,000 盘',
  },
  {
    id: 'repo-17',
    repoCode: '17',
    name: '实物档案库房',
    fullName: '实物档案库房（编号17）',
    shortName: '实物库房',
    categoryLabel: '实物档案',
    manager: '钱学亮',
    remarks: '充氮防弹恒湿密封柜，高纯度氮气保护金质奖牌、锦旗印章与外事互赠纪念品实物',
    totalRacks: 6,
    totalGrids: 180,
    totalBoxes: 1200,
    storedCount: '8,520 件',
  },
];

export interface RepoTreeSummary {
  repoCount: number;   // 库房总数
  totalRacks: number;  // 档案架总数
  totalGrids: number;  // 总格位数
  totalBoxes: number;  // 总档案盒数
}

export function buildRepoTreeSummary(nodes: RepoTreeNode[]): RepoTreeSummary {
  return {
    repoCount: nodes.length,
    totalRacks: nodes.reduce((sum, n) => sum + n.totalRacks, 0),
    totalGrids: nodes.reduce((sum, n) => sum + n.totalGrids, 0),
    totalBoxes: nodes.reduce((sum, n) => sum + n.totalBoxes, 0),
  };
}
