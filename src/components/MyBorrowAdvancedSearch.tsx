import React, { useState } from 'react';

interface MyBorrowAdvancedSearchProps {
  borrower: string;
  dept: string;
  onClose: () => void;
  onApply: (borrower: string, dept: string) => void;
}

/**
 * 我的借阅高级检索弹窗：借阅人 / 借阅部门包含匹配，确定后真正
 * 应用到列表筛选（与关键字、类型、状态、门类条件叠加），
 * 清空后确定即解除高级检索条件。
 */
export const MyBorrowAdvancedSearch: React.FC<MyBorrowAdvancedSearchProps> = ({
  borrower,
  dept,
  onClose,
  onApply,
}) => {
  const [draftBorrower, setDraftBorrower] = useState(borrower);
  const [draftDept, setDraftDept] = useState(dept);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-150">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">高级检索 - 档案借阅工单</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">借阅人姓名</label>
            <input
              type="text"
              placeholder="请输入借阅人姓名关键字..."
              value={draftBorrower}
              onChange={(e) => setDraftBorrower(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">借阅部门</label>
            <input
              type="text"
              placeholder="请输入借阅部门关键字..."
              value={draftDept}
              onChange={(e) => setDraftDept(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
            />
          </div>
          <p className="text-[11px] text-slate-400">
            两项均为包含匹配，与关键字、借阅类型、状态、档案门类筛选同时生效；留空表示该项不筛选。
          </p>
        </div>
        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50"
          >
            取消
          </button>
          <button
            type="button"
            onClick={() => onApply(draftBorrower.trim(), draftDept.trim())}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-xs"
          >
            确定检索
          </button>
        </div>
      </div>
    </div>
  );
};
