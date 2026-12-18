import React, { useState } from 'react';
import { UserCheck, ShieldCheck, Key, FileCheck, Clock, Download, CheckCircle2, Lock } from 'lucide-react';
import { Pagination } from '../components/Pagination';
import type { PersonalTask } from '../types/archive';
import { mockArchiveAppraisals, mockArchiveBorrows, mockArchiveCatalogs } from '../data/mockData';
import {
  buildMyPersonalTasks,
  buildTaskStatusOptions,
  buildTaskTypeOptions,
  countActionableTasks,
  countApprovedBorrows,
  filterPersonalTasks,
  summarizePersonalTasks,
} from '../data/accountAnalytics';
import {
  accountAvatarChar,
  currentAccountProfile,
  formatZeroViolationDays,
} from '../data/accountProfile';

interface MyAccountViewProps {
  onShowMessage: (msg: string) => void;
}

export const MyAccountView: React.FC<MyAccountViewProps> = ({ onShowMessage }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  // 待办与处理履历由共享借阅记录与到期销毁鉴定记录推导，不再手写
  const [tasks] = useState<PersonalTask[]>(() =>
    buildMyPersonalTasks(mockArchiveBorrows, mockArchiveAppraisals, mockArchiveCatalogs),
  );
  const actionableCount = countActionableTasks(tasks);
  const approvedBorrowCount = countApprovedBorrows(mockArchiveBorrows);

  // 筛选：类型与进度选项由任务数据推导，汇总随筛选联动，切换筛选回到第一页
  const [taskTypeFilter, setTaskTypeFilter] = useState('全部类型');
  const [statusFilter, setStatusFilter] = useState('全部进度');
  const [keyword, setKeyword] = useState('');
  const taskTypeOptions = buildTaskTypeOptions(tasks);
  const statusOptions = buildTaskStatusOptions(tasks);
  const filteredTasks = filterPersonalTasks(tasks, taskTypeFilter, statusFilter, keyword);
  const summary = summarizePersonalTasks(filteredTasks);
  const isFiltered = taskTypeFilter !== '全部类型' || statusFilter !== '全部进度' || keyword.trim() !== '';

  const paginatedData = filteredTasks.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Profile Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-blue-600 text-white font-extrabold text-2xl flex items-center justify-center border-2 border-blue-400 shadow-md">
            {accountAvatarChar(currentAccountProfile)}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold">{currentAccountProfile.name}</h2>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
                {currentAccountProfile.role} ({currentAccountProfile.roleGroup})
              </span>
            </div>
            <p className="text-xs text-slate-300 font-mono">
              工号: {currentAccountProfile.employeeNo} · 所属部门: {currentAccountProfile.department} · 证书: {currentAccountProfile.certificate}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onShowMessage('已成功更换硬件Ukey验签口令')}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium border border-white/10 transition-all flex items-center gap-1.5"
          >
            <Key className="w-3.5 h-3.5" />
            <span>更换密钥口令</span>
          </button>
        </div>
      </div>

      {/* Security Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400">待办审批事项</div>
            <div className="text-lg font-bold text-amber-600 dark:text-amber-400 font-mono">{actionableCount} 件需处理</div>
          </div>
          <Clock className="w-6 h-6 text-amber-500" />
        </div>

        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400">经手核准借阅</div>
            <div className="text-lg font-bold text-blue-600 dark:text-blue-400 font-mono">{approvedBorrowCount} 单</div>
          </div>
          <FileCheck className="w-6 h-6 text-blue-500" />
        </div>

        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400">安全保密零违规履历</div>
            <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono">{formatZeroViolationDays(currentAccountProfile)}</div>
          </div>
          <ShieldCheck className="w-6 h-6 text-emerald-500" />
        </div>
      </div>

      {/* Personal Tasks Table with exact 10 items per page */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 font-bold text-xs text-slate-900 dark:text-white flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span>我的待办与处理履历 (按时间降序)</span>
            <span className="text-[11px] font-normal text-slate-400 font-mono">
              {isFiltered
                ? `筛选出 ${summary.total} 项（待处理 ${summary.actionable} 项 · 已完成 ${summary.completed} 项）`
                : `显示最近 ${tasks.length} 项工作任务`}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-normal">
            <select
              value={taskTypeFilter}
              onChange={(e) => { setTaskTypeFilter(e.target.value); setCurrentPage(1); }}
              className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              {taskTypeOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            <input
              value={keyword}
              onChange={(e) => { setKeyword(e.target.value); setCurrentPage(1); }}
              placeholder="搜索任务单号或事项名称"
              className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 placeholder:text-slate-400"
            />
            {isFiltered && (
              <button
                onClick={() => { setTaskTypeFilter('全部类型'); setStatusFilter('全部进度'); setKeyword(''); setCurrentPage(1); }}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                清除筛选
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 whitespace-nowrap">任务单号</th>
                <th className="py-3 px-4 min-w-[240px]">任务事项名称</th>
                <th className="py-3 px-4 whitespace-nowrap">事项类型</th>
                <th className="py-3 px-4 whitespace-nowrap">提交时间</th>
                <th className="py-3 px-4 whitespace-nowrap">办理期限</th>
                <th className="py-3 px-4 whitespace-nowrap">密级要求</th>
                <th className="py-3 px-4 whitespace-nowrap">当前进度</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">操作</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-800 dark:text-slate-200">
              {paginatedData.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-4 font-mono font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                    {row.taskNo}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">
                    <div className="line-clamp-2" title={row.taskName}>
                      {row.taskName}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {row.taskType}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                    {row.submitTime}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                    {row.deadline}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                      {row.securityLevel}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      row.status === '已完成'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                    }`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => onShowMessage(`已处理事项 [${row.taskNo}]，结果已录入审计日志`)}
                      className="px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100 font-medium transition-colors"
                    >
                      {row.status === '已完成' ? '查阅凭证' : '快速办理'}
                    </button>
                  </td>
                </tr>
              ))}
              {paginatedData.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 px-4 text-center text-slate-400">
                    没有符合筛选条件的工作任务
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination displaying exactly 10 items per page */}
        <Pagination
          currentPage={currentPage}
          totalItems={filteredTasks.length}
          pageSize={PAGE_SIZE}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>
    </div>
  );
};
