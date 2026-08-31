import React, { useState, useEffect } from 'react';
import { TOPICS, CATEGORIES } from '../data/topics';
import {
  Search,
  BookOpen,
  CheckCircle2,
  Circle,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  GraduationCap,
  Sparkles,
  SlidersHorizontal,
  Code2,
  Check,
} from 'lucide-react';

export default function Layout({
  activeTopicId,
  onSelectTopic,
  children,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [completedTopics, setCompletedTopics] = useState(() => {
    try {
      const saved = localStorage.getItem('react_completed_topics');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 保存完成进度
  const toggleTopicCompleted = (e, id) => {
    e.stopPropagation();
    setCompletedTopics((prev) => {
      const next = prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id];
      localStorage.setItem('react_completed_topics', JSON.stringify(next));
      return next;
    });
  };

  // 过滤知识点
  const filteredTopics = TOPICS.filter((topic) => {
    const matchCategory = selectedCategory === 'all' || topic.categoryKey === selectedCategory;
    const matchSearch =
      topic.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      topic.subtitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      topic.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchCategory && matchSearch;
  });

  const currentIndex = TOPICS.findIndex((t) => t.id === activeTopicId);
  const currentTopic = TOPICS[currentIndex] || TOPICS[0];

  const handlePrev = () => {
    if (currentIndex > 0) {
      onSelectTopic(TOPICS[currentIndex - 1].id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNext = () => {
    if (currentIndex < TOPICS.length - 1) {
      onSelectTopic(TOPICS[currentIndex + 1].id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-900 font-sans">
      {/* 顶部全局导航栏 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* 左侧 Logo 与移动端菜单按钮 */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition"
              aria-label="Toggle Sidebar"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center shadow-sm">
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-none">
                  React 核心知识点全景学习工程
                </h1>
                <span className="text-[11px] text-slate-500 font-medium">
                  React 18 + Vite · JavaScript 交互式实战平台
                </span>
              </div>
            </div>
          </div>

          {/* 右侧进度与元信息 */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              <span>
                学习进度：
                <strong className="text-indigo-600 font-mono font-bold">
                  {completedTopics.length}
                </strong>
                / {TOPICS.length} 项 (
                {Math.round((completedTopics.length / TOPICS.length) * 100)}%)
              </span>
            </div>

            <button
              onClick={(e) => toggleTopicCompleted(e, activeTopicId)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                completedTopics.includes(activeTopicId)
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              {completedTopics.includes(activeTopicId) ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  已掌握本项
                </>
              ) : (
                <>
                  <Circle className="w-3.5 h-3.5" />
                  标记为已学
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 主体双栏布局 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex-1 w-full flex gap-6 relative">
        {/* 左侧侧边导航 (响应式 Drawer) */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-72 sm:w-80 bg-white border-r border-slate-200 p-4 transition-transform duration-300 lg:static lg:translate-x-0 lg:z-auto lg:rounded-2xl lg:border lg:shadow-xs lg:h-[calc(100vh-6.5rem)] lg:flex lg:flex-col ${
            isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
          }`}
        >
          {/* 移动端抽屉头部 */}
          <div className="flex lg:hidden items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <span className="font-bold text-sm text-slate-800">全部知识点导航</span>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 搜索过滤输入框 */}
          <div className="relative mb-3">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="搜索知识点 / 关键词 / Hook..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-7 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* 分类筛选器 */}
          <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2 scrollbar-none shrink-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-slate-900 text-white font-semibold shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.name.split('、')[1] || cat.name}
              </button>
            ))}
          </div>

          {/* 知识点目录滚动列表 */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
            {filteredTopics.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                未搜索到匹配知识点
              </div>
            ) : (
              filteredTopics.map((item) => {
                const isActive = item.id === activeTopicId;
                const isCompleted = completedTopics.includes(item.id);

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectTopic(item.id);
                      setIsSidebarOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-full text-left p-2.5 rounded-xl text-xs transition-all flex items-center justify-between gap-2 border ${
                      isActive
                        ? 'bg-indigo-50/90 border-indigo-300 text-indigo-900 font-semibold shadow-xs'
                        : 'bg-white hover:bg-slate-50 border-transparent text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`shrink-0 w-5 h-5 rounded-md flex items-center justify-center font-mono font-bold text-[10px] ${
                          isActive
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.id}
                      </span>
                      <div className="truncate">
                        <div className="truncate font-medium">{item.title}</div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {item.tags.join(' · ')}
                        </div>
                      </div>
                    </div>

                    <div
                      onClick={(e) => toggleTopicCompleted(e, item.id)}
                      className="shrink-0 p-1 hover:scale-110 transition"
                      title={isCompleted ? '已掌握' : '标记已学'}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-50" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300" />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* 遮罩层 (移动端) */}
        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          />
        )}

        {/* 右侧 Demo 主内容区 */}
        <main className="flex-1 min-w-0">
          {children}

          {/* 底部前后快捷切换导航 */}
          <div className="mt-8 pt-6 border-t border-slate-200/80 flex items-center justify-between gap-4">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition ${
                currentIndex === 0
                  ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-xs'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>上一知识点</span>
            </button>

            <span className="text-xs text-slate-500 font-medium hidden sm:inline">
              第 {currentIndex + 1} / {TOPICS.length} 节
            </span>

            <button
              onClick={handleNext}
              disabled={currentIndex === TOPICS.length - 1}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition ${
                currentIndex === TOPICS.length - 1
                  ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                  : 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700 shadow-sm'
              }`}
            >
              <span>下一知识点</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
