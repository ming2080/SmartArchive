import React, { useState } from 'react';
import { ShieldAlert, Lock } from 'lucide-react';
import { SystemAuditRecord } from '../types/archive';
import { mockSystemAuditLogs } from '../data/mockData';
import {
  buildAuditFilterOptions,
  buildRoleLogCounts,
  buildSystemAuditSummary,
} from '../data/auditAnalytics';
import { SystemAuditFilterBar } from '../components/SystemAuditFilterBar';
import { SystemAuditRoleCards } from '../components/SystemAuditRoleCards';
import { SystemAuditSummaryBar } from '../components/SystemAuditSummaryBar';
import { Pagination } from '../components/Pagination';

interface SystemAuditViewProps {
  onSelectRecord: (record: SystemAuditRecord) => void;
  onShowMessage: (msg: string) => void;
}

export const SystemAuditView: React.FC<SystemAuditViewProps> = ({
  onSelectRecord,
  onShowMessage,
}) => {
  const [dataList, setDataList] = useState<SystemAuditRecord[]>(mockSystemAuditLogs);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('全部角色');
  const [riskFilter, setRiskFilter] = useState('全部级别');
  const [operationFilter, setOperationFilter] = useState('全部类型');
  const [moduleFilter, setModuleFilter] = useState('全部模块');
  const [resultFilter, setResultFilter] = useState('全部结果');
  const [currentPage, setCurrentPage] = useState(1);

  // 三员卡片数据驱动：每员的日志条数与高风险条数由审计日志推导
  const roleLogCounts = buildRoleLogCounts(dataList);
  const filterOptions = buildAuditFilterOptions(dataList);

  const PAGE_SIZE = 10;

  const filteredData = dataList.filter((item) => {
    const matchesSearch =
      item.logNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.operator.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.module.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.ipAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.detail.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole =
      roleFilter === '全部角色' || item.roleType === roleFilter;

    const matchesRisk =
      riskFilter === '全部级别' || item.securityLevel === riskFilter;
    const matchesOperation =
      operationFilter === '全部类型' || item.operationType === operationFilter;
    const matchesModule =
      moduleFilter === '全部模块' || item.module === moduleFilter;
    const matchesResult =
      resultFilter === '全部结果' || item.result === resultFilter;

    return (
      matchesSearch &&
      matchesRole &&
      matchesRisk &&
      matchesOperation &&
      matchesModule &&
      matchesResult
    );
  }).sort((a, b) => (b.operationTime || "").localeCompare(a.operationTime || ""));

  // Sort descending by operationTime
  const sortedData = [...filteredData].sort(
    (a, b) => new Date(b.operationTime).getTime() - new Date(a.operationTime).getTime()
  );

  const summary = buildSystemAuditSummary(sortedData, dataList.length);

  const paginatedData = sortedData.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Banner */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400" />
            <span>系统管理与审计</span>
            <span className="text-xs font-normal text-slate-500 font-mono">(三员独立分立权限体制)</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            贯彻“三员分立”（系统管理员、安全保密员、安全审计员）权责隔离审计机制，全日志区块链防篡改。
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onShowMessage('已执行三员交叉鉴权与安全审计自检')}
            className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 flex items-center gap-1.5 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>三员交叉验签</span>
          </button>
        </div>
      </div>

      {/* Three Roles Overview：点击卡片联动角色筛选 */}
      <SystemAuditRoleCards
        roleLogCounts={roleLogCounts}
        roleFilter={roleFilter}
        onSelectRole={(role) => {
          setRoleFilter(role);
          setCurrentPage(1);
        }}
      />

      {/* Filter and Search Bar：下拉选项由日志推导 */}
      <SystemAuditFilterBar
        searchQuery={searchQuery}
        onSearchChange={(value) => {
          setSearchQuery(value);
          setCurrentPage(1);
        }}
        options={filterOptions}
        roleFilter={roleFilter}
        riskFilter={riskFilter}
        operationFilter={operationFilter}
        moduleFilter={moduleFilter}
        resultFilter={resultFilter}
        onFilterChange={(key, value) => {
          if (key === 'role') setRoleFilter(value);
          if (key === 'risk') setRiskFilter(value);
          if (key === 'operation') setOperationFilter(value);
          if (key === 'module') setModuleFilter(value);
          if (key === 'result') setResultFilter(value);
          setCurrentPage(1);
        }}
        onExport={() =>
          onShowMessage('已导出三员安全审计日志归档包 (带哈希密印)')
        }
      />

      <SystemAuditSummaryBar summary={summary} />

      {/* Main Table with exact headers */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            {/* Table Header preserving exact headers */}
            <thead className="bg-slate-100/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 whitespace-nowrap">日志编号</th>
                <th className="py-3 px-4 whitespace-nowrap">操作人员</th>
                <th className="py-3 px-4 whitespace-nowrap">角色类别</th>
                <th className="py-3 px-4 whitespace-nowrap">操作类型</th>
                <th className="py-3 px-4 whitespace-nowrap">操作模块</th>
                <th className="py-3 px-4 whitespace-nowrap">IP地址</th>
                <th className="py-3 px-4 whitespace-nowrap">操作时间</th>
                <th className="py-3 px-4 whitespace-nowrap">操作结果</th>
                <th className="py-3 px-4 whitespace-nowrap">安全级别</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">操作</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-800 dark:text-slate-200">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-400">
                    暂无相关审计日志记录
                  </td>
                </tr>
              ) : (
                paginatedData.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    {/* 日志编号 */}
                    <td className="py-3 px-4 font-mono font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                      {row.logNo}
                    </td>

                    {/* 操作人员 */}
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.operator}
                    </td>

                    {/* 角色类别 */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          row.roleType === '安全保密员'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : row.roleType === '安全审计员'
                            ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                            : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                        }`}
                      >
                        {row.roleType}
                      </span>
                    </td>

                    {/* 操作类型 */}
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {row.operationType}
                    </td>

                    {/* 操作模块 */}
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {row.module}
                    </td>

                    {/* IP地址 */}
                    <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                      {row.ipAddress}
                    </td>

                    {/* 操作时间 */}
                    <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                      {row.operationTime}
                    </td>

                    {/* 操作结果 */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={
                          row.result === '成功'
                            ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                            : 'text-amber-600 dark:text-amber-400 font-medium'
                        }
                      >
                        {row.result}
                      </span>
                    </td>

                    {/* 安全级别 */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          row.securityLevel === '高风险'
                            ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                            : row.securityLevel === '警告'
                            ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {row.securityLevel}
                      </span>
                    </td>

                    {/* 操作 */}
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onSelectRecord(row)}
                          className="px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100 font-medium transition-colors"
                        >
                          详情
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination displaying exactly 10 items per page */}
        <Pagination
          currentPage={currentPage}
          totalItems={sortedData.length}
          pageSize={PAGE_SIZE}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>
    </div>
  );
};
