import React, { useMemo, useState } from 'react';
import { BookOpenCheck, Clock, CheckCircle2, RotateCcw, ExternalLink, FileText, CheckCircle, ShieldAlert, X, Landmark, FileCheck } from 'lucide-react';
import { MyBorrowAdvancedSearch } from '../components/MyBorrowAdvancedSearch';
import { MyBorrowFilterBar } from '../components/MyBorrowFilterBar';
import { MyBorrowSummaryBar } from '../components/MyBorrowSummaryBar';
import { Pagination } from '../components/Pagination';
import {
  buildMyBorrowFilterOptions,
  buildMyBorrowLists,
  EMPTY_MY_BORROW_FILTER,
  filterMyBorrows,
  summarizeMyBorrows,
} from '../data/borrowAnalytics';
import { mockArchiveBorrows, mockArchiveCatalogs } from '../data/mockData';
import type { MyBorrowFilter, MyBorrowListItem, MyBorrowTab } from '../types/archive';

interface MyBorrowsViewProps {
  onShowMessage: (msg: string) => void;
}

export const MyBorrowsView: React.FC<MyBorrowsViewProps> = ({ onShowMessage }) => {
  const [activeTab, setActiveTab] = useState<MyBorrowTab>('pending');
  const [filter, setFilter] = useState<MyBorrowFilter>(EMPTY_MY_BORROW_FILTER);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);

  // Modals state
  const [detailItem, setDetailItem] = useState<MyBorrowListItem | null>(null);
  const [progressItem, setProgressItem] = useState<MyBorrowListItem | null>(null);
  const [archiveDetailItem, setArchiveDetailItem] = useState<MyBorrowListItem | null>(null);

  const PAGE_SIZE = 10;

  // 待审批 / 借阅历史两栏由共享借阅记录与档案目录推导，不再手写
  const { pending: pendingBorrows, history: historyBorrows } = useMemo(
    () => buildMyBorrowLists(mockArchiveBorrows, mockArchiveCatalogs),
    [],
  );

  // 当前页签列表、筛选选项、筛选结果与汇总全部由借阅数据推导并联动
  const tabItems = activeTab === 'pending' ? pendingBorrows : historyBorrows;
  const filterOptions = useMemo(
    () => buildMyBorrowFilterOptions(tabItems),
    [tabItems],
  );
  const currentData = useMemo(
    () => filterMyBorrows(tabItems, filter),
    [tabItems, filter],
  );
  const summary = useMemo(
    () => summarizeMyBorrows(currentData, tabItems.length),
    [currentData, tabItems.length],
  );
  const hasActiveFilter = Object.values(filter).some((value) => value.trim() !== '');
  const paginatedData = currentData.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  /** 改任一筛选条件都回到第一页并清空勾选，避免停留在失效页码 / 选中项 */
  const handleFilterChange = (patch: Partial<MyBorrowFilter>) => {
    setFilter((prev) => ({ ...prev, ...patch }));
    setCurrentPage(1);
    setSelectedIds([]);
  };

  const handleResetFilter = () => {
    setFilter(EMPTY_MY_BORROW_FILTER);
    setCurrentPage(1);
    setSelectedIds([]);
  };

  const handleTabChange = (tab: MyBorrowTab) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setSelectedIds([]);
    setFilter(EMPTY_MY_BORROW_FILTER);
  };

  const handleSelectAll = () => {
    if (selectedIds.length === paginatedData.length && paginatedData.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedData.map((d) => d.id));
    }
  };

  const handleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Top Tabs Header (待审批借阅 / 借阅历史) */}
      <div className="flex items-center border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 pt-4 rounded-t-xl shadow-xs">
        <button
          type="button"
          onClick={() => handleTabChange('pending')}
          className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'pending'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          待审批借阅 ({pendingBorrows.length})
        </button>
        <button
          type="button"
          onClick={() => handleTabChange('history')}
          className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'history'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          借阅历史 ({historyBorrows.length})
        </button>
      </div>

      {/* 筛选栏：关键字 + 类型 / 状态 / 门类下拉 + 高级检索，选项由数据推导 */}
      <MyBorrowFilterBar
        activeTab={activeTab}
        filter={filter}
        options={filterOptions}
        hasActiveFilter={hasActiveFilter}
        onFilterChange={handleFilterChange}
        onSearch={() => {
          setCurrentPage(1);
          onShowMessage(`已执行检索，筛选后 ${summary.filteredCount} 单`);
        }}
        onOpenAdvancedSearch={() => setShowAdvancedSearch(true)}
        onReset={handleResetFilter}
      />

      {/* 筛选后汇总：随全部筛选条件联动 */}
      <MyBorrowSummaryBar activeTab={activeTab} summary={summary} />

      {/* Table Panel */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-3 px-3 text-center w-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === paginatedData.length && paginatedData.length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded text-blue-600 border-slate-300 cursor-pointer"
                  />
                </th>
                <th className="py-3 px-3 text-center w-12">序号</th>
                {activeTab === 'history' && <th className="py-3 px-3 text-center whitespace-nowrap">状态</th>}
                <th className="py-3 px-4 whitespace-nowrap">借阅单号</th>
                <th className="py-3 px-3 whitespace-nowrap">借阅人</th>
                <th className="py-3 px-3 whitespace-nowrap">借阅类型</th>
                <th className="py-3 px-4 whitespace-nowrap">借阅部门</th>
                <th className="py-3 px-3 whitespace-nowrap">借阅时间</th>
                <th className="py-3 px-3 whitespace-nowrap">归还时间</th>
                <th className="py-3 px-4 min-w-[160px]">借阅目的</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">备注</th>
                <th className="py-3 px-3 whitespace-nowrap">电子文件权限</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">借阅内容</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">{activeTab === 'pending' ? '审批进度' : '审批结果'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={14} className="py-12 text-center text-slate-400">
                    暂无相关借阅记录
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, index) => {
                  const isChecked = selectedIds.includes(row.id);
                  return (
                    <tr
                      key={row.id}
                      className={`transition-colors ${
                        isChecked ? 'bg-blue-50/50 dark:bg-blue-950/30' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-3 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleSelectOne(row.id)}
                          className="w-4 h-4 rounded text-blue-600 border-slate-300 cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-slate-500">
                        {(currentPage - 1) * PAGE_SIZE + index + 1}
                      </td>
                      {activeTab === 'history' && (
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.status === '已归还'
                                ? 'bg-emerald-100 text-emerald-700'
                                : row.status === '未归还'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                      )}
                      <td className="py-3 px-4 font-mono font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                        {row.borrowNo}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">{row.borrowUser}</td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {row.borrowType}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">{row.borrowDept}</td>
                      <td className="py-3 px-3 font-mono text-slate-600 whitespace-nowrap">{row.borrowDate}</td>
                      <td className="py-3 px-3 font-mono text-slate-600 whitespace-nowrap">{row.returnDate}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300 truncate max-w-[160px]" title={row.purpose}>
                        {row.purpose}
                      </td>
                      <td className="py-3 px-3 text-center text-slate-400">{row.remark}</td>
                      <td className="py-3 px-3 font-mono text-slate-600 whitespace-nowrap">{row.permission}</td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDetailItem(row)}
                          className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                        >
                          查看详情
                        </button>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setProgressItem(row)}
                          className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                        >
                          {activeTab === 'pending' ? '查看审批进度' : '查看审批结果'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination: 10 items per page */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-500 font-mono">
            已选 <span className="font-bold text-blue-600">{selectedIds.length}</span> 项，显示第 {currentData.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1} -{' '}
            {Math.min(currentPage * PAGE_SIZE, currentData.length)} 条，共{' '}
            <span className="font-bold text-slate-900 dark:text-white">{currentData.length}</span> 条借阅记录
          </div>
          <Pagination
            currentPage={currentPage}
            totalItems={currentData.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      {/* 1. 档案详细信息弹窗（点击档号触发） */}
      {archiveDetailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Landmark className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">档案元数据详情 档号：{archiveDetailItem.archiveNo}</h3>
              </div>
              <button onClick={() => setArchiveDetailItem(null)} className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="text-xs font-mono text-blue-600 font-bold">{archiveDetailItem.archiveNo}</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">{archiveDetailItem.archiveTitle}</div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 block mb-1">所属全宗号</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{archiveDetailItem.fondsNo}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">档案门类分类</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{archiveDetailItem.category}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">保管期限</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{archiveDetailItem.retention}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">密级标识</span>
                  <span className="font-semibold text-rose-600">{archiveDetailItem.security}</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 text-indigo-700 dark:text-indigo-300">
                该电子文件已通过国家档案局“四性”检测，并加盖国密SM3数字时间戳。
              </div>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setArchiveDetailItem(null)}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs"
              >
                关闭详情
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. 借阅单详情弹窗 (View Detail Modal) */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">借阅单详情凭证 - {detailItem.borrowNo}</h3>
              </div>
              <button onClick={() => setDetailItem(null)} className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">关联档案信息</div>
                <div className="font-semibold text-slate-900 dark:text-white">{detailItem.archiveTitle}</div>
                <div className="font-mono text-indigo-600">
                  档号：
                  <button
                    type="button"
                    onClick={() => {
                      setDetailItem(null);
                      setArchiveDetailItem(detailItem);
                    }}
                    className="hover:underline font-bold"
                  >
                    {detailItem.archiveNo}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 block mb-1">借阅人与部门</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{detailItem.borrowUser} ({detailItem.borrowDept})</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">借阅目的</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{detailItem.purpose}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">借阅时间</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{detailItem.borrowDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">归还时间</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{detailItem.returnDate}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
              >
                确定关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. 审批进度/结果弹窗 */}
      {progressItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {activeTab === 'pending' ? '审批进度详情' : '审批结果归档'} - {progressItem.borrowNo}
                </h3>
              </div>
              <button onClick={() => setProgressItem(null)} className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs py-2">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold shrink-0 mt-0.5">✓</div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">1. 提交借阅申请工单</div>
                    <p className="text-slate-500 text-[11px]">申请人：{progressItem.borrowUser} ({progressItem.borrowDept}) | 时间：{progressItem.borrowDate} 09:30:15</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold shrink-0 mt-0.5">✓</div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">2. 部门主管审核（{progressItem.borrowDept}）</div>
                    <p className="text-slate-500 text-[11px]">审核人：周主管 | 意见：同意借阅 | 时间：{progressItem.borrowDate} 11:20:00</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold shrink-0 mt-0.5 ${activeTab === 'pending' ? 'bg-amber-100 text-amber-600 animate-pulse' : 'bg-emerald-100 text-emerald-600'}`}>
                    {activeTab === 'pending' ? '⏳' : '✓'}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">3. 档案馆馆长审批与授权发布</div>
                    <p className="text-slate-500 text-[11px]">
                      {activeTab === 'pending' ? '当前状态：档案馆保密与业务复核中，预计2小时内完成。' : '审核人：档案馆总编审 | 结果：审批通过并已下发数字水印授权 | 时间：2026-11-06 14:00:00'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setProgressItem(null)}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 高级检索弹窗：借阅人 / 部门包含匹配，确定后真正应用到筛选 */}
      {showAdvancedSearch && (
        <MyBorrowAdvancedSearch
          borrower={filter.borrower}
          dept={filter.dept}
          onClose={() => setShowAdvancedSearch(false)}
          onApply={(borrower, dept) => {
            handleFilterChange({ borrower, dept });
            setShowAdvancedSearch(false);
            onShowMessage(
              borrower || dept ? '高级检索条件已应用' : '高级检索条件已清空',
            );
          }}
        />
      )}
    </div>
  );
};
