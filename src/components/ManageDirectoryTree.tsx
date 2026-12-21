import React from 'react';
import {
  Building2,
  ChevronRight,
  File,
  Folder,
  FolderTree,
  Layers,
} from 'lucide-react';
import type { ManageCategoryOption, ManageTreeNode } from '../types/archive';

interface ManageDirectoryTreeProps {
  tree: ManageTreeNode[];
  categories: ManageCategoryOption[];
  totalCount: number;
  fondsLabel: string;
  selectedFolder: string;
  selectedYear: string;
  selectedCategory: string;
  onReset: () => void;
  onSelectFolder: (folderName: string, year?: string) => void;
  onSelectCategory: (categoryName: string) => void;
}

/** 档案管理页左侧目录树与分类表：节点条数由文件 + 案卷清单推导 */
export const ManageDirectoryTree: React.FC<ManageDirectoryTreeProps> = ({
  tree,
  categories,
  totalCount,
  fondsLabel,
  selectedFolder,
  selectedYear,
  selectedCategory,
  onReset,
  onSelectFolder,
  onSelectCategory,
}) => (
  <div className="w-full lg:w-64 space-y-4 shrink-0">
    {/* Panel 1: 档案目录树 */}
    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
        <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          <FolderTree className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>档案目录树</span>
        </h3>
        <span className="text-[10px] font-mono text-slate-400">{fondsLabel}</span>
      </div>

      <div className="space-y-1 text-xs font-mono">
        <button
          onClick={onReset}
          className={`w-full flex items-center gap-1.5 text-left py-1.5 px-2 rounded transition-colors ${
            selectedFolder === '全部目录'
              ? 'bg-blue-600 text-white font-bold'
              : 'text-slate-800 dark:text-slate-200 font-bold hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Building2
            className={`w-4 h-4 ${selectedFolder === '全部目录' ? 'text-white' : 'text-amber-500'}`}
          />
          <span className="truncate flex-1">成都市住房和城乡建设局</span>
          <span className="text-[10px] opacity-80">{totalCount}</span>
        </button>

        <div className="pl-3 space-y-1 border-l-2 border-slate-200 dark:border-slate-800 ml-2 pt-1">
          {tree.map((cat) => {
            const isSelectedFolder = selectedFolder === cat.name;
            return (
              <div key={cat.name} className="space-y-0.5">
                <button
                  onClick={() => onSelectFolder(cat.name)}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-left transition-colors ${
                    isSelectedFolder
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-bold border-l-2 border-blue-600'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="truncate">{cat.name}</span>
                  </div>
                  <span className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] text-slate-400">{cat.total}</span>
                    <ChevronRight
                      className={`w-3 h-3 text-slate-400 transition-transform ${isSelectedFolder ? 'rotate-90' : ''}`}
                    />
                  </span>
                </button>

                {isSelectedFolder && (
                  <div className="pl-5 space-y-0.5 border-l border-blue-200 dark:border-blue-900 ml-2 py-0.5">
                    {cat.years.map((y) => {
                      const isSelectedYear = selectedYear === y.label;
                      return (
                        <button
                          key={y.label}
                          onClick={() => onSelectFolder(cat.name, y.label)}
                          className={`w-full flex items-center gap-1.5 py-1 px-2 text-[11px] rounded transition-colors text-left ${
                            isSelectedYear
                              ? 'bg-blue-600 text-white font-bold'
                              : 'text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100'
                          }`}
                        >
                          <File className="w-3 h-3 shrink-0" />
                          <span className="flex-1">{y.label}</span>
                          <span className="text-[10px] opacity-80">{y.count}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>

    {/* Panel 2: 分类表 */}
    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
        <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>分类表</span>
        </h3>
      </div>

      <div className="space-y-1 text-xs font-mono">
        {categories.map((cls) => {
          const isSelected = selectedCategory === cls.label;
          return (
            <button
              key={cls.label}
              onClick={() => onSelectCategory(cls.label)}
              className={`w-full flex items-center justify-between gap-2 text-left px-2 py-1.5 rounded transition-colors ${
                isSelected
                  ? 'bg-indigo-600 text-white font-bold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="truncate">{cls.label}</span>
              <span className="text-[10px] opacity-80 shrink-0">{cls.count}</span>
            </button>
          );
        })}
      </div>
    </div>
  </div>
);
