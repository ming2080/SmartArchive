import React, { useState } from 'react';
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  FileCheck,
  User,
  X,
  AlertCircle,
  Check,
} from 'lucide-react';
import { Pagination } from '../components/Pagination';
import { AppraisalApprovalFilterBar } from '../components/AppraisalApprovalFilterBar';
import { AppraisalApprovalSummaryBar } from '../components/AppraisalApprovalSummaryBar';
import { mockArchiveAppraisals } from '../data/mockData';
import {
  buildPendingApprovals,
  buildApprovalHistory,
  deriveApprovalFilterOptions,
  filterPendingApprovals,
  filterApprovalHistory,
  summarizeApprovals,
} from '../data/appraisalAnalytics';
import type {
  PendingApprovalItem,
  ApprovalHistoryItem,
  AppraisalApprovalFilter,
} from '../types/archive';

interface AppraisalApprovalViewProps {
  onShowMessage: (msg: string) => void;
  onSelectRecord?: (rec: any) => void;
}

// 待我审批与审批历史两栏由共享鉴定记录推导，见 src/data/appraisalAnalytics.ts
const initialPendingList: PendingApprovalItem[] = buildPendingApprovals(mockArchiveAppraisals);
const initialHistoryList: ApprovalHistoryItem[] = buildApprovalHistory(mockArchiveAppraisals);

export const AppraisalApprovalView: React.FC<AppraisalApprovalViewProps> = ({
  onShowMessage,
  onSelectRecord,
}) => {
  // Active Tab: 'pending' (待我审批) | 'history' (审批历史)
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');

  // Search Query for Applicant Name
  const [applicantQuery, setApplicantQuery] = useState('');
  const [activeSearchTerm, setActiveSearchTerm] = useState('');

  // 下拉筛选：鉴定类型 / 鉴定结果两页签共用，审批结果仅历史页签生效
  const [dropdownFilter, setDropdownFilter] = useState<
    Omit<AppraisalApprovalFilter, 'applicant'>
  >({ type: '全部类型', result: '全部结果', approveResult: '全部审批结果' });

  const handleDropdownChange = (
    key: 'type' | 'result' | 'approveResult',
    value: string,
  ) => {
    setDropdownFilter((prev) => ({ ...prev, [key]: value }));
    setPendingPage(1);
    setHistoryPage(1);
  };

  const handleResetDropdowns = () => {
    setDropdownFilter({
      type: '全部类型',
      result: '全部结果',
      approveResult: '全部审批结果',
    });
    setPendingPage(1);
    setHistoryPage(1);
    onShowMessage('已清除鉴定审批下拉筛选条件');
  };

  // Main Datasets
  const [pendingList, setPendingList] = useState<PendingApprovalItem[]>(initialPendingList);
  const [historyList, setHistoryList] = useState<ApprovalHistoryItem[]>(initialHistoryList);

  // Pagination
  const [pendingPage, setPendingPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const PAGE_SIZE = 10;

  // Processing Modal State
  const [activeItem, setActiveItem] = useState<PendingApprovalItem | null>(null);
  const [approvalDecision, setApprovalDecision] = useState<'agree' | 'reject'>('agree');
  const [approvalComment, setApprovalComment] = useState('');

  // Handle Search Trigger
  const handleSearch = () => {
    setActiveSearchTerm(applicantQuery.trim());
    setPendingPage(1);
    setHistoryPage(1);
    if (applicantQuery.trim()) {
      onShowMessage(`已筛选申请人包含 [${applicantQuery.trim()}] 的鉴定审批记录`);
    } else {
      onShowMessage('已重置申请人筛选条件，显示全量鉴定审批数据');
    }
  };

  const handleResetSearch = () => {
    setApplicantQuery('');
    setActiveSearchTerm('');
    setPendingPage(1);
    setHistoryPage(1);
    onShowMessage('已重置搜索条件');
  };

  // 筛选口径统一走 appraisalAnalytics：申请人关键字 + 三组下拉
  const approvalFilter: AppraisalApprovalFilter = {
    applicant: activeSearchTerm,
    ...dropdownFilter,
  };
  const filterOptions = deriveApprovalFilterOptions(pendingList, historyList);

  const filteredPendingList = filterPendingApprovals(
    pendingList,
    approvalFilter,
  );

  const paginatedPendingList = filteredPendingList.slice(
    (pendingPage - 1) * PAGE_SIZE,
    pendingPage * PAGE_SIZE
  );

  const filteredHistoryList = filterApprovalHistory(
    historyList,
    approvalFilter,
  );

  const paginatedHistoryList = filteredHistoryList.slice(
    (historyPage - 1) * PAGE_SIZE,
    historyPage * PAGE_SIZE
  );

  const activeSummary =
    activeTab === 'pending'
      ? summarizeApprovals(filteredPendingList, pendingList.length)
      : summarizeApprovals(filteredHistoryList, historyList.length);

  // Open Approval Modal
  const handleOpenApprovalModal = (item: PendingApprovalItem) => {
    setActiveItem(item);
    setApprovalDecision('agree');
    setApprovalComment('');
  };

  // Submit Approval
  const handleConfirmApproval = () => {
    if (!activeItem) return;

    // Use October date to stay consistent
    const nowStr = `2026-11-05 17:00`;
    const finalResult =
      approvalDecision === 'agree'
        ? '同意'
        : `不同意 (${approvalComment || '无价值档案，请按正常流程处理'})`;

    // Add to history
    const newHistoryItem: ApprovalHistoryItem = {
      id: `appr-h-${Date.now()}`,
      status: '已处理审批',
      type: activeItem.type,
      applicant: activeItem.applicant,
      result: activeItem.result,
      reason: activeItem.reason,
      applyTime: activeItem.applyTime,
      approveTime: nowStr,
      approveResult: finalResult,
    };

    setHistoryList((prev) => [newHistoryItem, ...prev]);

    // Remove from pending
    setPendingList((prev) => prev.filter((i) => i.id !== activeItem.id));

    // Reset modal
    setActiveItem(null);

    onShowMessage(
      `已完成对 [${activeItem.applicant}] 提交的 [${activeItem.type}] 审核（审批结果：${
        approvalDecision === 'agree' ? '同意' : '驳回'
      }）`
    );
  };

  return (
    <div className="p-4 space-y-4 bg-slate-50 dark:bg-slate-900 min-h-screen text-xs">
      {/* Top Header Card - Font scale aligned with other views */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xs border border-slate-200 dark:border-slate-800 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            鉴定审批管理
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            审定档案保管期限变更、解密降密及档案销毁申请，确保档案处理全程留痕与合规性。
          </p>
        </div>

        {/* Search Bar matching screenshot format */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700">
            <span className="text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap font-medium">
              申请人:
            </span>
            <input
              type="text"
              value={applicantQuery}
              onChange={(e) => setApplicantQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="请输入申请人"
              className="w-36 bg-transparent text-xs text-slate-800 dark:text-slate-200 outline-none placeholder:text-slate-400"
            />
            {applicantQuery && (
              <button
                onClick={handleResetSearch}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            onClick={handleSearch}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-1 shadow-xs"
          >
            <Search className="w-3.5 h-3.5" />
            检索
          </button>
        </div>
      </div>

      {/* 筛选栏与筛选后汇总：选项由两份清单推导，汇总随筛选联动 */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xs border border-slate-200 dark:border-slate-800 p-4">
        <AppraisalApprovalFilterBar
          options={filterOptions}
          filter={approvalFilter}
          showApproveResult={activeTab === 'history'}
          onFilterChange={handleDropdownChange}
          onReset={handleResetDropdowns}
        />
      </div>
      <AppraisalApprovalSummaryBar
        summary={activeSummary}
        showApproveResult={activeTab === 'history'}
      />

      {/* Main Content Area */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xs border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Navigation Tabs Header */}
        <div className="border-b border-slate-200 dark:border-slate-700 px-4 pt-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('pending')}
              className={`pb-2.5 text-xs sm:text-sm font-semibold transition-colors relative flex items-center gap-1.5 ${
                activeTab === 'pending'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <span>待我审批</span>
              <span
                className={`px-1.5 py-0.5 text-[11px] rounded-full font-bold ${
                  activeTab === 'pending'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                }`}
              >
                {filteredPendingList.length}
              </span>
              {activeTab === 'pending' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`pb-2.5 text-xs sm:text-sm font-semibold transition-colors relative flex items-center gap-1.5 ${
                activeTab === 'history'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <span>审批历史</span>
              <span
                className={`px-1.5 py-0.5 text-[11px] rounded-full font-bold ${
                  activeTab === 'history'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                }`}
              >
                {filteredHistoryList.length}
              </span>
              {activeTab === 'history' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full" />
              )}
            </button>
          </div>

          {activeSearchTerm && (
            <div className="mb-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <span>检索模式: 申请人 =</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                "{activeSearchTerm}"
              </span>
              <button
                onClick={handleResetSearch}
                className="ml-2 text-slate-400 hover:text-red-500 text-xs underline"
              >
                清除
              </button>
            </div>
          )}
        </div>

        {/* Tab Content 1: 待我审批 */}
        {activeTab === 'pending' && (
          <div className="p-4 space-y-3">
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="w-full text-left border-collapse text-xs text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 font-semibold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="py-2.5 px-3 text-center w-12 whitespace-nowrap">序号</th>
                    <th className="py-2.5 px-3 w-28 whitespace-nowrap">审批状态</th>
                    <th className="py-2.5 px-3 w-28 whitespace-nowrap">鉴定类型</th>
                    <th className="py-2.5 px-3 w-24 whitespace-nowrap">申请人</th>
                    <th className="py-2.5 px-3">鉴定结果</th>
                    <th className="py-2.5 px-3">理由</th>
                    <th className="py-2.5 px-3 text-center w-24 whitespace-nowrap">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80 bg-white dark:bg-slate-800">
                  {paginatedPendingList.length > 0 ? (
                    paginatedPendingList.map((item, index) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-700/50 transition-colors"
                      >
                        <td className="py-2.5 px-3 text-center text-slate-400 font-mono">
                          {(pendingPage - 1) * PAGE_SIZE + index + 1}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60">
                            <Clock className="w-3 h-3 animate-pulse" />
                            {item.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                              item.type === '保管鉴定'
                                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                                : 'bg-purple-50 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                            }`}
                          >
                            {item.type}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">
                          {item.applicant}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-100">
                          {item.result}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                          {item.reason}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            onClick={() => handleOpenApprovalModal(item)}
                            className="px-2.5 py-0.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition-colors shadow-xs inline-flex items-center gap-1"
                          >
                            处理
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        <div className="flex flex-col items-center justify-center gap-1.5">
                          <AlertCircle className="w-6 h-6 text-slate-300" />
                          <span>暂无待处理的鉴定审批记录</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {filteredPendingList.length > 0 && (
              <div className="pt-1">
                <Pagination
                  currentPage={pendingPage}
                  totalItems={filteredPendingList.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setPendingPage}
                />
              </div>
            )}
          </div>
        )}

        {/* Tab Content 2: 审批历史 */}
        {activeTab === 'history' && (
          <div className="p-4 space-y-3">
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="w-full text-left border-collapse text-xs text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 font-semibold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="py-2.5 px-3 text-center w-12 whitespace-nowrap">序号</th>
                    <th className="py-2.5 px-3 w-24 whitespace-nowrap">审批状态</th>
                    <th className="py-2.5 px-3 w-24 whitespace-nowrap">鉴定类型</th>
                    <th className="py-2.5 px-3 w-20 whitespace-nowrap">申请人</th>
                    <th className="py-2.5 px-3">鉴定结果</th>
                    <th className="py-2.5 px-3">理由</th>
                    <th className="py-2.5 px-3 w-32 whitespace-nowrap">申请时间</th>
                    <th className="py-2.5 px-3 w-32 whitespace-nowrap">审批时间</th>
                    <th className="py-2.5 px-3 w-40 whitespace-nowrap">审批结果</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80 bg-white dark:bg-slate-800">
                  {paginatedHistoryList.length > 0 ? (
                    paginatedHistoryList.map((item, index) => {
                      const isAgree = item.approveResult.startsWith('同意');
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-700/50 transition-colors"
                        >
                          <td className="py-2.5 px-3 text-center text-slate-400 font-mono">
                            {(historyPage - 1) * PAGE_SIZE + index + 1}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                              <CheckCircle2 className="w-3 h-3 text-slate-500" />
                              {item.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                                item.type === '保管鉴定'
                                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                                  : 'bg-purple-50 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                              }`}
                            >
                              {item.type}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">
                            {item.applicant}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-100">
                            {item.result}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                            {item.reason}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {item.applyTime}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {item.approveTime}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                                isAgree
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60'
                              }`}
                            >
                              {isAgree ? (
                                <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                              )}
                              {item.approveResult}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-slate-400">
                        <div className="flex flex-col items-center justify-center gap-1.5">
                          <AlertCircle className="w-6 h-6 text-slate-300" />
                          <span>暂无鉴定审批历史记录</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {filteredHistoryList.length > 0 && (
              <div className="pt-1">
                <Pagination
                  currentPage={historyPage}
                  totalItems={filteredHistoryList.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setHistoryPage}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Approval Handling Modal */}
      {activeItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-xs">
            {/* Modal Header */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-800/80">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-blue-600" />
                办理档案鉴定审批
              </h3>
              <button
                onClick={() => setActiveItem(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded p-1 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-4">
              {/* Item Overview Card */}
              <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-lg border border-slate-200/80 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-mono">单号: {activeItem.id}</span>
                  <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                    {activeItem.type}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-300 text-[11px]">
                  <div>
                    <span className="text-slate-400">申请人：</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {activeItem.applicant}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">申请时间：</span>
                    <span>{activeItem.applyTime}</span>
                  </div>
                </div>

                <div className="text-[11px]">
                  <span className="text-slate-400">鉴定拟定结果：</span>
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    {activeItem.result}
                  </span>
                </div>

                <div className="text-[11px] pt-1 border-t border-slate-200 dark:border-slate-700/60">
                  <span className="text-slate-400">申请理由：</span>
                  <span className="text-slate-700 dark:text-slate-300">{activeItem.reason}</span>
                </div>
              </div>

              {/* Approval Decision Radio */}
              <div className="space-y-1.5">
                <label className="block font-medium text-slate-700 dark:text-slate-300">
                  审批决定 <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setApprovalDecision('agree')}
                    className={`p-2.5 rounded-lg border text-center font-medium transition-all flex items-center justify-center gap-1.5 ${
                      approvalDecision === 'agree'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 ring-1 ring-emerald-500/20'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    同意通过
                  </button>

                  <button
                    type="button"
                    onClick={() => setApprovalDecision('reject')}
                    className={`p-2.5 rounded-lg border text-center font-medium transition-all flex items-center justify-center gap-1.5 ${
                      approvalDecision === 'reject'
                        ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 ring-1 ring-rose-500/20'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    驳回申请
                  </button>
                </div>
              </div>

              {/* Approval Comment */}
              <div className="space-y-1">
                <label className="block font-medium text-slate-700 dark:text-slate-300">
                  审批意见 / 备注说明
                </label>
                <textarea
                  rows={2.5}
                  value={approvalComment}
                  onChange={(e) => setApprovalComment(e.target.value)}
                  placeholder={
                    approvalDecision === 'agree'
                      ? '请输入审批通过意见（选填，默认同意义见）'
                      : '请输入具体驳回理由（例如：无价值档案，请按正常流程销毁）'
                  }
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium transition-colors"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmApproval}
                className={`px-4 py-1.5 rounded-lg text-white font-medium transition-colors shadow-xs ${
                  approvalDecision === 'agree'
                    ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
                    : 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800'
                }`}
              >
                提交审批结果
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
