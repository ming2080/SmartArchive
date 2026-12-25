import React from 'react';
import { Building2, ChevronRight, File, Folder, FolderTree } from 'lucide-react';
import type { ArchiveAppraisalTreeNode } from '../types/archive';

/** 档案鉴定页左侧目录树：门类、年度与条数由三份鉴定清单推导 */
export const ArchiveAppraisalDirectoryTree: React.FC<{
  nodes: ArchiveAppraisalTreeNode[];
  selectedFolder: string;
  selectedYear: string;
  onReset: () => void;
  onSelectFolder: (folderName: string, year?: string) => void;
}> = ({ nodes, selectedFolder, selectedYear, onReset, onSelectFolder }) => (
  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3">
    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
      <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
        <FolderTree className="w-4 h-4 text-purple-600 dark:text-purple-400" />
        <span>档案目录树</span>
      </h3>
      <span className="text-[10px] font-mono text-slate-400">0110全宗</span>
    </div>

    <div className="space-y-1 text-xs font-mono">
      <button
        onClick={onReset}
        className={`w-full flex items-center gap-1.5 text-left py-1.5 px-2 rounded transition-colors ${
          selectedFolder === '全部目录'
            ? 'bg-purple-600 text-white font-bold'
            : 'text-slate-800 dark:text-slate-200 font-bold hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        <Building2
          className={`w-4 h-4 ${selectedFolder === '全部目录' ? 'text-white' : 'text-amber-500'}`}
        />
        <span className="truncate">成都市住房和城乡建设局</span>
      </button>

      <div className="pl-3 space-y-1 border-l-2 border-slate-200 dark:border-slate-800 ml-2 pt-1">
        {nodes.map((node) => {
          const isSelectedFolder = selectedFolder === node.name;
          return (
            <div key={node.name} className="space-y-0.5">
              <button
                onClick={() => onSelectFolder(node.name)}
                className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-left transition-colors ${
                  isSelectedFolder
                    ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 font-bold border-l-2 border-purple-600'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="truncate">{node.name}</span>
                  <span className="text-[10px] text-slate-400">({node.count})</span>
                </span>
                <ChevronRight
                  className={`w-3 h-3 text-slate-400 transition-transform ${isSelectedFolder ? 'rotate-90' : ''}`}
                />
              </button>

              {isSelectedFolder && node.years.length > 0 && (
                <div className="pl-5 space-y-0.5 border-l border-purple-200 dark:border-purple-900 ml-2 py-0.5">
                  {node.years.map((year) => {
                    const isSelectedYear = selectedYear === year;
                    return (
                      <button
                        key={year}
                        onClick={() => onSelectFolder(node.name, year)}
                        className={`w-full flex items-center gap-1.5 py-1 px-2 text-[11px] rounded transition-colors text-left ${
                          isSelectedYear
                            ? 'bg-purple-600 text-white font-bold'
                            : 'text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-slate-100'
                        }`}
                      >
                        <File className="w-3 h-3 shrink-0" />
                        <span>{year}</span>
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
);
