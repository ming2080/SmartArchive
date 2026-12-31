import React, { useMemo, useState } from 'react';
import {
  Inbox,
  Layers,
  Archive,
  Trash2,
  Bell,
  Clock,
  CheckCircle2,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  Send,
  Calendar,
  BarChart2,
  PieChart,
  ArrowUpRight,
  Filter,
} from 'lucide-react';
import type { DashboardTodoFilter, NavigationModule } from '../types/archive';
import { DashboardTodoFilterBar } from '../components/DashboardTodoFilterBar';
import { DashboardTrendSummaryBar } from '../components/DashboardTrendSummaryBar';
import {
  buildAnnouncementSummary,
  buildAnnouncements,
  buildCategoryShares,
  buildCategorySummary,
  buildDashboardKpis,
  buildMonthBorrowTrend,
  buildReturnReminderSummary,
  buildReturnReminders,
  buildTodoFilterOptions,
  buildTodoItems,
  buildTrendAxis,
  buildTrendSummary,
  buildWeekBorrowTrend,
  DASHBOARD_TODAY,
  DASHBOARD_TODAY_SHORT,
} from '../data/dashboardAnalytics';

interface DashboardViewProps {
  onNavigate: (module: NavigationModule) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  // Chart tab state for 档案借阅统计 (本周 / 本月)
  const [trendTab, setTrendTab] = useState<'week' | 'month'>('week');
  // Selected filter for 待办事项
  const [todoFilter, setTodoFilter] = useState<DashboardTodoFilter>('all');
  // Interactive hover point on trend chart：默认落在近 7 日最后一天（基准日），由数据长度推导
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState<number | null>(
    () => buildWeekBorrowTrend().length - 1,
  );

  // 1. KPI 数据：数量千分位与涨跌幅标签由数据模块原始数值推导，图标按 key 映射
  const kpiIcons = {
    collect: Inbox,
    organize: Layers,
    inbound: Archive,
    destroy: Trash2,
  } as const;
  const kpiData = buildDashboardKpis().map((kpi) => ({
    ...kpi,
    icon: kpiIcons[kpi.key],
  }));

  // 2. 待办事项：短日期由待办时间推导
  const todoItems = buildTodoItems();

  const todoFilterOptions = buildTodoFilterOptions(todoItems);
  const filteredTodos =
    todoFilter === 'all'
      ? todoItems
      : todoItems.filter((item) => item.type === todoFilter);
  // 待办优先级配色：高优先级红色、中优先级琥珀、已核准绿色
  const todoPriorityClass = (priority: string) =>
    priority.includes('高')
      ? 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300'
      : priority.includes('中')
        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
        : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300';

  // 3. 归还提醒：状态由应还日期相对基准日推导，按应还日期升序
  const returnReminders = buildReturnReminders();
  const returnReminderSummary = buildReturnReminderSummary(returnReminders);

  // 4. 公告通知：“新”标记由发布日期相对基准日推导
  const announcements = buildAnnouncements();
  const announcementSummary = buildAnnouncementSummary(announcements);

  // 5. 档案类型占比：百分比由馆藏量计算得出
  const categoryChartData = buildCategoryShares();
  const categorySummary = buildCategorySummary(categoryChartData);

  // 6. 档案借阅统计 (Up to current date 2026-11-04)：本月趋势由周数据筛选生成
  const weekTrendData = buildWeekBorrowTrend();

  const monthTrendData = buildMonthBorrowTrend();

  const activeTrendData = trendTab === 'week' ? weekTrendData : monthTrendData;

  // 借阅统计图坐标轴：上限与刻度线由当前趋势数据推导，不再手写 75 / 50 / 25
  const trendAxis = useMemo(() => buildTrendAxis(activeTrendData), [activeTrendData]);
  // 趋势副标题与悬浮提示的日期标注由基准日推导
  const trendYear = DASHBOARD_TODAY.slice(0, 4);
  const trendMonth = Number(DASHBOARD_TODAY.slice(5, 7));
  const monthStartShort = `${DASHBOARD_TODAY.slice(5, 7)}-01`;
  // 趋势汇总随本周/本月切换联动
  const trendSummary = useMemo(
    () => buildTrendSummary(activeTrendData),
    [activeTrendData],
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Executive Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-blue-400 text-xs font-mono font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>档案智能管理平台 · 工作台控制中心</span>
            <span>·</span>
            <span>{trendYear}年{trendMonth}月实时状态</span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            欢迎使用 档案智能管理工作台
          </h2>
          <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
            重构档案全生命周期的可视化管理大盘，集成智能收集整编、四性合规校验、借阅归还追踪与库房物联网监控。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => onNavigate('archive_inflow')}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-all shadow-md flex items-center gap-2"
          >
            <Inbox className="w-4 h-4" />
            <span>档案收集与接收</span>
          </button>
          <button
            onClick={() => onNavigate('archive_catalog')}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/10 transition-all flex items-center gap-2"
          >
            <BarChart2 className="w-4 h-4" />
            <span>全馆档案检索</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: Redesigned 4 KPI Cards (Non-identical to default, rich metric tags) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.title}
              className={`p-5 rounded-2xl border ${kpi.borderColor} ${kpi.bgColor} shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 relative overflow-hidden group`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block mb-1">
                    {kpi.title}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black font-mono tracking-tight text-slate-900 dark:text-white">
                      {kpi.count}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {kpi.unit}
                    </span>
                  </div>
                </div>

                <div className={`w-11 h-11 rounded-xl bg-white dark:bg-slate-900 shadow-xs border border-slate-200/80 dark:border-slate-800 flex items-center justify-center ${kpi.textColor} shrink-0 group-hover:scale-105 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-mono">
                  <TrendingUp className="w-3 h-3" />
                  {kpi.change}
                </span>
                <span className="text-slate-500 dark:text-slate-400 line-clamp-1">
                  {kpi.desc}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* SECTION 2: Re-arranged Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* BLOCK 1: 档案借阅统计 (Re-styled Line Graph Area) */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>档案借阅统计</span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {trendTab === 'week'
                    ? `全馆档案近7日（截至 ${DASHBOARD_TODAY_SHORT}）每日借阅与归还对账趋势`
                    : `全馆档案本月至今（${monthStartShort} 至 ${DASHBOARD_TODAY_SHORT}）每日借阅与归还对账趋势`}
                </p>
              </div>

              <div className="flex items-center gap-4">
                {/* Legend */}
                <div className="flex items-center gap-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <span className="text-slate-600 dark:text-slate-400 font-medium">档案借阅</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="text-slate-600 dark:text-slate-400 font-medium">档案归还</span>
                  </div>
                </div>

                {/* Week/Month Filter Tabs */}
                <div className="flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium">
                  <button
                    onClick={() => {
                      setTrendTab('week');
                      setHoveredTrendIdx(weekTrendData.length - 1);
                    }}
                    className={`px-3 py-1 rounded-md transition-colors ${
                      trendTab === 'week'
                        ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-bold shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    本周
                  </button>
                  <button
                    onClick={() => {
                      setTrendTab('month');
                      setHoveredTrendIdx(monthTrendData.length - 1);
                    }}
                    className={`px-3 py-1 rounded-md transition-colors ${
                      trendTab === 'month'
                        ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-bold shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    本月
                  </button>
                </div>
              </div>
            </div>

            {/* Custom Interactive Responsive Chart View */}
            <div className="space-y-2">
              <div className="h-56 w-full flex items-end justify-between gap-2 pt-6 pb-2 px-4 border-b border-slate-100 dark:border-slate-800 relative">
                {/* Horizontal Guide Lines */}
                <div className="absolute inset-x-0 top-0 border-b border-dashed border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-400 font-mono">{trendAxis.guides[0]}</div>
                <div className="absolute inset-x-0 top-1/3 border-b border-dashed border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-400 font-mono">{trendAxis.guides[1]}</div>
                <div className="absolute inset-x-0 top-2/3 border-b border-dashed border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-400 font-mono">{trendAxis.guides[2]}</div>

                {/* Interactive Bar/Line Columns */}
                {activeTrendData.map((d, idx) => {
                  const maxVal = trendAxis.max;
                  const borrowH = (d.borrow / maxVal) * 100;
                  const returnH = (d.returnItem / maxVal) * 100;
                  const isHovered = hoveredTrendIdx === idx;

                  return (
                    <div
                      key={d.date}
                      onMouseEnter={() => setHoveredTrendIdx(idx)}
                      className="flex-1 flex flex-col items-center justify-end h-full z-10 group cursor-pointer"
                    >
                      {/* Tooltip on hover */}
                      {isHovered && (
                        <div className="absolute top-1 z-20 p-2.5 rounded-lg bg-slate-900 text-white text-[11px] shadow-xl border border-slate-700 space-y-1 font-mono pointer-events-none animate-in fade-in duration-150">
                          <div className="font-bold text-slate-300">{trendYear}-{d.date}</div>
                          <div className="flex items-center gap-2 text-blue-400">
                            <span>借阅:</span>
                            <strong className="text-white">{d.borrow} 件</strong>
                          </div>
                          <div className="flex items-center gap-2 text-emerald-400">
                            <span>归还:</span>
                            <strong className="text-white">{d.returnItem} 件</strong>
                          </div>
                        </div>
                      )}

                      {/* Bar Indicators */}
                      <div className="flex items-end gap-1.5 w-full max-w-[28px] justify-center h-full pt-4">
                        <div
                          className={`w-3 rounded-t-md transition-all duration-300 ${
                            isHovered ? 'bg-blue-600 scale-x-110 shadow-xs' : 'bg-blue-500/80'
                          }`}
                          style={{ height: `${borrowH}%` }}
                        />
                        <div
                          className={`w-3 rounded-t-md transition-all duration-300 ${
                            isHovered ? 'bg-emerald-600 scale-x-110 shadow-xs' : 'bg-emerald-500/80'
                          }`}
                          style={{ height: `${returnH}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Date X-Axis */}
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 px-4 pt-1">
                {activeTrendData.map((d) => (
                  <span
                    key={`x-${d.date}`}
                    className={`text-center font-medium ${
                      d.date === DASHBOARD_TODAY_SHORT ? 'text-blue-600 dark:text-blue-400 font-bold' : ''
                    }`}
                  >
                    {d.date}
                  </span>
                ))}
              </div>
            </div>

            <DashboardTrendSummaryBar
              summary={trendSummary}
              periodLabel={trendTab === 'week' ? '本周' : '本月'}
            />
          </div>

          {/* BLOCK 2: 待办事项 (Re-styled Card with Filters & Actions) */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">待办事项与批示</h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-[10px] font-mono font-bold">
                  {filteredTodos.length} 项待处理
                </span>
              </div>

              <DashboardTodoFilterBar
                options={todoFilterOptions}
                value={todoFilter}
                onChange={setTodoFilter}
              />
            </div>

            {/* Todo List */}
            <div className="space-y-2.5">
              {filteredTodos.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-400">
                  当前筛选下暂无待办事项
                </div>
              )}
              {filteredTodos.map((todo) => (
                <div
                  key={todo.id}
                  className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 hover:border-blue-300 transition-all flex items-start justify-between gap-4 group"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {todo.title}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-3 pl-3 font-mono">
                      <span>提交人/节点: {todo.user}</span>
                      <span>·</span>
                      <span>时间: {todo.time}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${todoPriorityClass(todo.priority)}`}
                    >
                      {todo.priority}
                    </span>
                    <button
                      onClick={() => onNavigate(todo.type === 'borrow' ? 'archive_borrow' : 'four_testing')}
                      className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors flex items-center gap-1 shadow-xs"
                    >
                      <span>及时处理</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN (1/3 width) */}
        <div className="space-y-6">

          {/* BLOCK 3: 档案类型占比 (Re-styled Segment Chart & Legend) */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <PieChart className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>档案类型占比</span>
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">
                {trendYear}年最新分布 · 共 {categorySummary.totalCount.toLocaleString('en-US')} 卷
              </span>
            </div>

            {/* Segment Progress Stack */}
            <div className="space-y-3">
              <div className="h-4 w-full rounded-full bg-slate-100 dark:bg-slate-800 flex overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700">
                {categoryChartData.map((c) => (
                  <div
                    key={c.name}
                    className={`h-full ${c.color} first:rounded-l-full last:rounded-r-full hover:opacity-90 transition-opacity cursor-pointer`}
                    style={{ width: c.pct }}
                    title={`${c.name}: ${c.pct}`}
                  />
                ))}
              </div>

              {/* Legend Items */}
              <div className="space-y-2 pt-2">
                {categoryChartData.map((c) => (
                  <div key={c.name} className="flex items-center justify-between text-xs p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${c.color} shrink-0`} />
                      <span className="text-slate-700 dark:text-slate-300 font-medium">{c.name}</span>
                    </div>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {c.count.toLocaleString('en-US')} 卷 ·{' '}
                      <span className="font-bold text-slate-900 dark:text-slate-100">{c.pct}</span>
                    </span>
                  </div>
                ))}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono pt-1">
                共 {categorySummary.categoryCount} 个门类 · 最大门类 {categorySummary.topName}（{categorySummary.topPct}）
              </div>
            </div>
          </div>

          {/* BLOCK 4: 归还提醒 (Re-styled Table View) */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>归还提醒</span>
              </h3>
              <button
                onClick={() => onNavigate('archive_borrow')}
                className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-medium"
              >
                查看全部借阅台账 →
              </button>
            </div>

            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              共 {returnReminderSummary.totalCount} 条 ·{' '}
              <span className={returnReminderSummary.overdueCount > 0 ? 'text-red-600 dark:text-red-400 font-bold' : undefined}>
                已逾期 {returnReminderSummary.overdueCount} 条
              </span>{' '}
              · 今日到期 {returnReminderSummary.todayCount} 条 · 未到期{' '}
              {returnReminderSummary.upcomingCount} 条 · 涉及{' '}
              {returnReminderSummary.borrowerCount} 人 / {returnReminderSummary.deptCount} 个部门
            </div>
            <div className="space-y-2.5">
              {returnReminders.map((rem) => (
                <div
                  key={rem.id}
                  className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 flex items-center justify-between gap-3"
                >
                  <div className="space-y-1 truncate">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate" title={rem.title}>
                      {rem.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      借阅人: {rem.borrower} ({rem.dept})
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                      {rem.returnDate}
                    </div>
                    <span
                      className={`text-[10px] font-semibold ${
                        rem.status.kind === 'overdue'
                          ? 'text-red-600 dark:text-red-400'
                          : rem.status.kind === 'today'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {rem.status.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* BLOCK 5: 公告通知 (Re-styled Editorial List) */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>公告通知</span>
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">
                共 {announcementSummary.totalCount} 条 · 新 {announcementSummary.newCount} 条
              </span>
            </div>

            <div className="space-y-3">
              {announcements.map((anc) => (
                <div
                  key={anc.id}
                  className="space-y-1 group cursor-pointer p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[10px] font-semibold shrink-0">
                        {anc.tag}
                      </span>
                      {anc.isNew && (
                        <span className="px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-[10px] font-bold shrink-0">
                          新
                        </span>
                      )}
                      <span className="text-slate-900 dark:text-slate-100 font-medium group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate transition-colors">
                        {anc.title}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400 shrink-0 ml-2">
                      {anc.date}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
