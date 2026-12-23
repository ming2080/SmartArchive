import React from 'react';
import { ShieldAlert, ShieldCheck, UserCheck } from 'lucide-react';
import type { RoleLogCount } from '../types/archive';

const ROLE_META: Record<
  RoleLogCount['role'],
  { desc: string; icon: React.ReactNode; iconClass: string }
> = {
  系统管理员: {
    desc: '负责系统运维、全宗配置与环境监控',
    icon: <UserCheck className="w-5 h-5" />,
    iconClass: 'bg-blue-50 dark:bg-blue-950/60 text-blue-600',
  },
  安全保密员: {
    desc: '负责用户权限划定、密级授权与安全策略',
    icon: <ShieldCheck className="w-5 h-5" />,
    iconClass: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600',
  },
  安全审计员: {
    desc: '负责所有操作记录审查与违规行为追溯',
    icon: <ShieldAlert className="w-5 h-5" />,
    iconClass: 'bg-red-50 dark:bg-red-950/60 text-red-600',
  },
};

interface SystemAuditRoleCardsProps {
  roleLogCounts: RoleLogCount[];
  roleFilter: string;
  onSelectRole: (role: string) => void;
}

/** 三员概览卡片：条数由日志推导，点击卡片联动角色筛选，再点取消 */
export const SystemAuditRoleCards: React.FC<SystemAuditRoleCardsProps> = ({
  roleLogCounts,
  roleFilter,
  onSelectRole,
}) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
    {roleLogCounts.map((item) => {
      const meta = ROLE_META[item.role];
      const active = roleFilter === item.role;
      return (
        <button
          key={item.role}
          type="button"
          onClick={() => onSelectRole(active ? '全部角色' : item.role)}
          className={`p-3.5 rounded-xl border bg-white dark:bg-slate-900 flex items-center gap-3 text-left transition-colors ${
            active
              ? 'border-blue-500 ring-1 ring-blue-500/40'
              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold ${meta.iconClass}`}
          >
            {meta.icon}
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {item.role}
              {active ? (
                <span className="ml-1.5 text-[10px] font-medium text-blue-600">
                  已筛选
                </span>
              ) : null}
            </div>
            <div className="text-[11px] text-slate-500">{meta.desc}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              审计日志 {item.logCount} 条 · 高风险 {item.highRiskCount} 条 ·
              警告 {item.warningCount} 条
            </div>
          </div>
        </button>
      );
    })}
  </div>
);
