import React, { useState } from 'react';
import {
  Search,
  FolderSearch,
  Filter,
  Eye,
  BookOpen,
  Download,
  Bookmark,
  Sparkles,
  ChevronRight,
  CheckSquare,
  Square,
  ArrowLeft,
  Building2,
} from 'lucide-react';
import { Pagination } from '../components/Pagination';
import { CatalogFilterBar } from '../components/CatalogFilterBar';
import { CatalogSummaryBar } from '../components/CatalogSummaryBar';
import { mockArchiveCatalogs } from '../data/mockData';
import {
  CATALOG_FONDS_OPTIONS,
  buildCatalogCategoryCounts,
  buildCatalogFilterOptions,
  buildCatalogSearchDataset,
  buildCatalogSummary,
  buildInitialSearchHistory,
} from '../data/catalogAnalytics';
import type { CatalogSearchItem } from '../types/archive';

interface ArchiveCatalogViewProps {
  onSelectRecord: (record: any) => void;
  onApplyBorrow: (record: any) => void;
  onShowMessage: (msg: string) => void;
}

// 检索结果数据集由共享档案目录推导，见 src/data/catalogAnalytics.ts

export const ArchiveCatalogView: React.FC<ArchiveCatalogViewProps> = ({
  onSelectRecord,
  onApplyBorrow,
  onShowMessage,
}) => {
  // Navigation mode: 'search_page' (条目检索初始页) vs 'result_page' (检索结果页)
  const [viewState, setViewState] = useState<'search_page' | 'result_page'>('search_page');

  // Search input state (authentic municipal entity fonds)
  const [companyFonds, setCompanyFonds] = useState(CATALOG_FONDS_OPTIONS[0].value);
  const [searchKeywords, setSearchKeywords] = useState('就业,WS,2026');

  // 检索结果数据集由共享档案目录推导
  const [catalogSearchDataset] = useState<CatalogSearchItem[]>(() =>
    buildCatalogSearchDataset(mockArchiveCatalogs),
  );

  // Category Filter Tabs（门类与借阅统计、我的收藏同一档号中段映射）
  const [activeMainCategory, setActiveMainCategory] = useState<string>('文书档案');

  // 结果页密级、保管期限与年度筛选（下拉选项由检索数据集推导）
  const [securityFilter, setSecurityFilter] = useState<string>('全部');
  const [retentionFilter, setRetentionFilter] = useState<string>('全部');
  const [yearFilter, setYearFilter] = useState<string>('全部');
  const catalogFilterOptions = buildCatalogFilterOptions(catalogSearchDataset);

  // Multi-selection state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  // Pagination state (10 items per page)
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  // Search History：初始 5 条由共享档案目录关键词推导
  const [searchHistory, setSearchHistory] = useState<string[]>(() =>
    buildInitialSearchHistory(mockArchiveCatalogs),
  );

  // Handle execute search
  const handleExecuteSearch = (queryOverride?: string) => {
    const q = queryOverride !== undefined ? queryOverride : searchKeywords;
    if (!q.trim()) {
      onShowMessage('请输入需要检索的关键词');
      return;
    }
    setSearchKeywords(q);

    // Update history (max 5 items, newest first)
    setSearchHistory((prev) => {
      const filtered = prev.filter((item) => item !== q);
      return [q, ...filtered].slice(0, 5);
    });

    setViewState('result_page');
    setCurrentPage(1);
    onShowMessage(`条目检索成功，已查找到相关结果`);
  };

  // 先按关键词、密级、保管期限与年度过滤（门类签条数由此推导），再按门类过滤
  const baseFilteredDataset = catalogSearchDataset.filter((item) => {
    // Keyword match
    const keywordsArr = searchKeywords
      .split(/[,，\s]+/)
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    const matchesKeyword =
      keywordsArr.length === 0 ||
      keywordsArr.some(
        (kw) =>
          item.title.toLowerCase().includes(kw) ||
          item.archiveRefCode.toLowerCase().includes(kw) ||
          item.docNo.toLowerCase().includes(kw) ||
          item.year.toString().includes(kw)
      );

    const matchesSecurity =
      securityFilter === '全部' || item.securityLevel === securityFilter;
    const matchesRetention =
      retentionFilter === '全部' || item.retentionPeriod === retentionFilter;
    const matchesYear =
      yearFilter === '全部' || item.year === Number(yearFilter);

    return matchesKeyword && matchesSecurity && matchesRetention && matchesYear;
  });

  const catalogCategoryCounts = buildCatalogCategoryCounts(baseFilteredDataset);

  const filteredDataset = baseFilteredDataset
    .filter(
      (item) =>
        activeMainCategory === '全部' || item.category === activeMainCategory,
    )
    .sort((a, b) => (b.creationDate || '').localeCompare(a.creationDate || ''));

  // Sort descending by creation date/year
  const sortedDataset = [...filteredDataset].sort((a, b) => b.year - a.year);

  const catalogSummary = buildCatalogSummary(
    filteredDataset,
    catalogSearchDataset.length,
  );

  // Paginated dataset (exactly 10 per page)
  const paginatedDataset = sortedDataset.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // Toggle single item selection
  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Toggle select all on current page
  const toggleSelectAllPage = () => {
    const pageIds = paginatedDataset.map((i) => i.id);
    const allSelected = pageIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  // Toggle Favorite
  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(id);
      onShowMessage(exists ? '已取消收藏该档案条目' : '已将该档案条目加入我的收藏');
      return exists ? prev.filter((i) => i !== id) : [...prev, id];
    });
  };

  // Real browser file export (CSV / Excel UTF-8 with BOM)
  const handleRealExport = (exportSelectedOnly: boolean) => {
    const exportRecords = exportSelectedOnly
      ? sortedDataset.filter((r) => selectedIds.includes(r.id))
      : sortedDataset;

    if (exportRecords.length === 0) {
      onShowMessage('请先在列表中勾选需要导出的档案目录');
      return;
    }

    const timestamp = new Date().toISOString().slice(0, 10);
    const fileName = `数字档案目录检索结果_${timestamp}.csv`;

    const headers = [
      '全宗号',
      '档号',
      '文件题名',
      '文号',
      '责任者',
      '年度',
      '成文日期',
      '归档日期',
      '保管期限',
      '密级',
      '档案门类',
      '归档状态',
    ];

    const csvRows = exportRecords.map((r) => [
      `"${r.archiveRefCode ? r.archiveRefCode.split('-')[0] : '0110'}"`,
      `"${(r.archiveRefCode || '').replace(/"/g, '""')}"`,
      `"${(r.title || '').replace(/"/g, '""')}"`,
      `"${(r.docNo || '').replace(/"/g, '""')}"`,
      `"${(r.author || '').replace(/"/g, '""')}"`,
      `"${r.year}"`,
      `"${(r.creationDate || '').replace(/"/g, '""')}"`,
      `"${(r.creationDate || '').replace(/"/g, '""')}"`,
      `"${(r.retentionPeriod || '').replace(/"/g, '""')}"`,
      `"${(r.securityLevel || '').replace(/"/g, '""')}"`,
      `"${(r.category || '').replace(/"/g, '""')}"`,
      `"已归档"`,
    ]);

    const csvString = '\uFEFF' + [headers.join(','), ...csvRows.map((row) => row.join(','))].join('\r\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onShowMessage(`已成功导出真实 CSV/Excel 表格文件 [${fileName}]（共包含 ${exportRecords.length} 条目录记录）`);
  };

  // Highlight search keywords in title
  const highlightKeywords = (text: string) => {
    const keywordsArr = searchKeywords
      .split(/[,，\s]+/)
      .map((k) => k.trim())
      .filter((k) => k.length > 0);

    if (keywordsArr.length === 0) return text;

    let result = text;
    keywordsArr.forEach((kw) => {
      const regex = new RegExp(`(${kw})`, 'gi');
      result = result.replace(regex, '___HIGHLIGHT___$1___ENDHIGHLIGHT___');
    });

    const parts = result.split(/(___HIGHLIGHT___|___ENDHIGHLIGHT___)/);
    let isHighlight = false;

    return (
      <span>
        {parts.map((part, idx) => {
          if (part === '___HIGHLIGHT___') {
            isHighlight = true;
            return null;
          }
          if (part === '___ENDHIGHLIGHT___') {
            isHighlight = false;
            return null;
          }
          if (isHighlight) {
            return (
              <span key={idx} className="bg-amber-200 dark:bg-amber-900/80 text-amber-900 dark:text-amber-200 font-bold px-0.5 rounded">
                {part}
              </span>
            );
          }
          return part;
        })}
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* STATE 1: 条目检索 初始首页态 */}
      {viewState === 'search_page' && (
        <div className="min-h-[70vh] flex flex-col justify-center p-6">
          <div className="max-w-4xl mx-auto w-full space-y-8">
            {/* Title */}
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                条目检索
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                全馆集中目录检索 · 支持全字段模糊搜索与多关键词组合调阅
              </p>
            </div>

            {/* Main Centered Search Input Lockup */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border-2 border-blue-500/80 shadow-2xl p-2 flex flex-col sm:flex-row items-center gap-2">
              {/* Fonds Select */}
              <div className="w-full sm:w-64 border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-slate-800 pb-2 sm:pb-0 pr-2">
                <select
                  value={companyFonds}
                  onChange={(e) => setCompanyFonds(e.target.value)}
                  className="w-full bg-transparent text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-hidden py-2 px-3 cursor-pointer"
                >
                  {CATALOG_FONDS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Keyword Input */}
              <div className="flex-1 w-full relative">
                <input
                  type="text"
                  placeholder='请输入关键词进行检索，多个关键词用空格或","分开'
                  value={searchKeywords}
                  onChange={(e) => setSearchKeywords(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleExecuteSearch();
                  }}
                  className="w-full text-xs py-2.5 px-3 bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden"
                />
              </div>

              {/* Search Button */}
              <button
                onClick={() => handleExecuteSearch()}
                className="w-full sm:w-auto px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-lg hover:shadow-blue-500/25 transition-all shrink-0 flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4" />
                <span>检 索</span>
              </button>
            </div>

            {/* Quick History Tags */}
            <div className="flex items-center justify-center gap-2 text-xs flex-wrap">
              <span className="text-slate-400 dark:text-slate-500">最近检索历史:</span>
              {searchHistory.map((item) => (
                <button
                  key={item}
                  onClick={() => handleExecuteSearch(item)}
                  className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-slate-700 transition-all font-mono text-[11px]"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STATE 2: 条目检索结果页 */}
      {viewState === 'result_page' && (
        <div className="space-y-5">
          {/* Top Compact Search Bar Header */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setViewState('search_page')}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="返回条目检索主页"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="text-base font-bold text-slate-900 dark:text-white shrink-0">
                  条目检索结果
                </h2>

                {/* Compact Search Input Lockup */}
                <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-800">
                  <select
                    value={companyFonds}
                    onChange={(e) => setCompanyFonds(e.target.value)}
                    className="text-xs font-semibold text-slate-800 dark:text-slate-200 bg-transparent py-1.5 px-3 border-r border-slate-200 dark:border-slate-700 focus:outline-hidden cursor-pointer"
                  >
                    {CATALOG_FONDS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={searchKeywords}
                    onChange={(e) => setSearchKeywords(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleExecuteSearch();
                    }}
                    className="text-xs py-1.5 px-3 bg-transparent text-slate-900 dark:text-slate-100 focus:outline-hidden w-60"
                  />

                  <button
                    onClick={() => handleExecuteSearch()}
                    className="px-4 py-1.5 bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition-colors"
                  >
                    检索
                  </button>
                </div>
              </div>

              {/* Advanced search hint link */}
              <div className="text-xs text-slate-500 dark:text-slate-400">
                对检索结果不满意？试试{' '}
                <button
                  onClick={() => onShowMessage('已开启多条件组合高级检索模式')}
                  className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                >
                  高级检索
                </button>
              </div>
            </div>

            {/* Time & Count Info */}
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono pt-1">
              本次检索耗时 <span className="font-bold text-blue-600 dark:text-blue-400">0.12s</span>，共为您找到相关结果约{' '}
              <span className="font-bold text-slate-900 dark:text-slate-100">{sortedDataset.length}</span> 个
            </div>
          </div>

          {/* Primary Category Filter Tabs */}
          <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-8 text-xs font-semibold overflow-x-auto">
            {catalogCategoryCounts.map(({ category, count }) => (
              <button
                key={category}
                onClick={() => {
                  setActiveMainCategory(category);
                  setCurrentPage(1);
                }}
                className={`pb-3 transition-colors whitespace-nowrap border-b-2 ${
                  activeMainCategory === category
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {category} ({count})
              </button>
            ))}
          </div>

          <CatalogFilterBar
            options={catalogFilterOptions}
            securityLevel={securityFilter}
            retentionPeriod={retentionFilter}
            year={yearFilter}
            onSecurityLevelChange={(value) => {
              setSecurityFilter(value);
              setCurrentPage(1);
            }}
            onRetentionPeriodChange={(value) => {
              setRetentionFilter(value);
              setCurrentPage(1);
            }}
            onYearChange={(value) => {
              setYearFilter(value);
              setCurrentPage(1);
            }}
            onReset={() => {
              setSecurityFilter('全部');
              setRetentionFilter('全部');
              setYearFilter('全部');
              setCurrentPage(1);
            }}
          />

          <CatalogSummaryBar
            summary={catalogSummary}
            selectedCount={selectedIds.length}
            favoriteCount={favoriteIds.length}
          />

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                if (selectedIds.length === 0) {
                  onShowMessage('请先勾选需要申请借阅的条目');
                  return;
                }
                onShowMessage(`已批量提交 ${selectedIds.length} 项档案调阅申请`);
              }}
              className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-xs transition-colors"
            >
              申请借阅
            </button>

            <button
              onClick={() => {
                if (selectedIds.length === 0) {
                  onShowMessage('请先勾选需要加入收藏的条目');
                  return;
                }
                setSelectedIds([]);
                onShowMessage(`已将 ${selectedIds.length} 项档案放入我的个人收藏夹`);
              }}
              className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-xs transition-colors"
            >
              加入收藏
            </button>

            <button
              onClick={() => handleRealExport(true)}
              className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-xs transition-colors cursor-pointer"
            >
              导出选中 ({selectedIds.length})
            </button>

            <button
              onClick={() => handleRealExport(false)}
              className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-xs transition-colors cursor-pointer"
            >
              导出全部 ({sortedDataset.length})
            </button>
          </div>

          {/* Redesigned Sleek Executive Results Data Table */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-3 w-10 text-center">
                      <button
                        onClick={toggleSelectAllPage}
                        className="text-slate-500 hover:text-slate-900 dark:hover:text-white"
                        title="全选/取消全选"
                      >
                        {paginatedDataset.length > 0 &&
                        paginatedDataset.every((i) => selectedIds.includes(i.id)) ? (
                          <CheckSquare className="w-4 h-4 text-blue-600" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </th>
                    <th className="py-3 px-3 w-12 text-center whitespace-nowrap">序号</th>
                    <th className="py-3 px-4 min-w-[260px]">文件题名</th>
                    <th className="py-3 px-4 whitespace-nowrap text-center">年度</th>
                    <th className="py-3 px-4 whitespace-nowrap font-mono">文件档号</th>
                    <th className="py-3 px-4 whitespace-nowrap font-mono">文号</th>
                    <th className="py-3 px-4 whitespace-nowrap text-center">密级</th>
                    <th className="py-3 px-4 whitespace-nowrap text-center">保管期限</th>
                    <th className="py-3 px-4 whitespace-nowrap text-right">操作</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-800 dark:text-slate-200">
                  {paginatedDataset.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-slate-400">
                        未匹配到相关条目结果，建议缩减关键词重试
                      </td>
                    </tr>
                  ) : (
                    paginatedDataset.map((row, idx) => {
                      const isSelected = selectedIds.includes(row.id);
                      const isFav = favoriteIds.includes(row.id);
                      const globalIndex = (currentPage - 1) * PAGE_SIZE + idx + 1;

                      return (
                        <tr
                          key={row.id}
                          className={`transition-colors ${
                            isSelected
                              ? 'bg-blue-50/70 dark:bg-blue-950/40'
                              : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <td className="py-3 px-3 text-center">
                            <button
                              onClick={() => toggleSelectRow(row.id)}
                              className="text-slate-400 hover:text-blue-600"
                            >
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-blue-600" />
                              ) : (
                                <Square className="w-4 h-4" />
                              )}
                            </button>
                          </td>

                          <td className="py-3 px-3 text-center font-mono font-medium text-slate-500 whitespace-nowrap">
                            {globalIndex}
                          </td>

                          <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                            <div className="line-clamp-2" title={row.title}>
                              {highlightKeywords(row.title)}
                            </div>
                          </td>

                          <td className="py-3 px-4 text-center font-mono font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {row.year}
                          </td>

                          <td className="py-3 px-4 font-mono font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                            {highlightKeywords(row.archiveRefCode)}
                          </td>

                          <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {row.docNo}
                          </td>

                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                row.securityLevel === '公开'
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                  : row.securityLevel === '机密'
                                  ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                                  : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {row.securityLevel}
                            </span>
                          </td>

                          <td className="py-3 px-4 text-center font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {row.retentionPeriod}
                          </td>

                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => toggleFavorite(row.id)}
                                className={`p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                                  isFav ? 'text-amber-500' : 'text-slate-400'
                                }`}
                                title={isFav ? '已收藏' : '加入收藏'}
                              >
                                <Bookmark className="w-3.5 h-3.5 fill-current" />
                              </button>
                              <button
                                onClick={() => onSelectRecord(row)}
                                className="px-2 py-1 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100 font-medium transition-colors"
                              >
                                预览
                              </button>
                              <button
                                onClick={() => onApplyBorrow(row)}
                                className="px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 font-medium transition-colors"
                              >
                                申请
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination displaying exactly 10 items per page */}
            <Pagination
              currentPage={currentPage}
              totalItems={sortedDataset.length}
              pageSize={PAGE_SIZE}
              onPageChange={(page) => setCurrentPage(page)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
