import React, { useState, useRef, useMemo } from 'react';
import DemoContainer from '../components/DemoContainer';
import { Layers, Zap, Sliders, Cpu, Sparkles, CheckCircle2 } from 'lucide-react';

// 生成 10,000 条长列表数据
const BIG_DATASET = Array.from({ length: 10000 }, (_, index) => ({
  id: index + 1,
  title: `数据记录项 #${index + 1} - React 虚拟列表滚动性能测试`,
  category: ['前端工程', '性能优化', '底层架构', '算法调优'][index % 4],
  timestamp: new Date(Date.now() - index * 60000).toLocaleTimeString(),
}));

const ITEM_HEIGHT = 50; // 每项固定高度 50px
const CONTAINER_HEIGHT = 350; // 可视窗口高度 350px
const BUFFER_SIZE = 4; // 缓冲区渲染条数（防止快速滚动白屏）

/**
 * 知识点 31：虚拟长列表渲染优化 (Virtual Scrolling / Windowing)
 */
export default function Demo31_VirtualList() {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef(null);
  const [useVirtualization, setUseVirtualization] = useState(true);

  // 监听滚动事件
  const handleScroll = (e) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  // 计算当前可视区域的 起始索引 (startIndex) 与 结束索引 (endIndex)
  const { visibleData, startIndex, offsetY, totalHeight } = useMemo(() => {
    const totalCount = BIG_DATASET.length;
    const totalH = totalCount * ITEM_HEIGHT;

    if (!useVirtualization) {
      return {
        visibleData: BIG_DATASET.slice(0, 100), // 普通模式截断 100 条避免全量直接卡死
        startIndex: 0,
        offsetY: 0,
        totalHeight: totalH,
      };
    }

    // 1. 计算可视区起始与结束序号
    const start = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - BUFFER_SIZE);
    const visibleCount = Math.ceil(CONTAINER_HEIGHT / ITEM_HEIGHT) + 2 * BUFFER_SIZE;
    const end = Math.min(totalCount, start + visibleCount);

    // 2. 截取真实需要渲染的这十几条 DOM
    const visibleItems = BIG_DATASET.slice(start, end);
    // 3. 计算上方偏移位移量
    const currentOffsetY = start * ITEM_HEIGHT;

    return {
      visibleData: visibleItems,
      startIndex: start,
      offsetY: currentOffsetY,
      totalHeight: totalH,
    };
  }, [scrollTop, useVirtualization]);

  return (
    <DemoContainer
      number={31}
      title="虚拟列表与大数据长列表渲染 (Virtual Windowing)"
      category="六、性能优化与封装"
      description="在处理数千甚至数万条数据的长列表时，直接将所有 DOM 节点挂载到页面会导致巨大的内存消耗和极其严重的滚动掉帧卡顿。虚拟列表（Virtual List / Windowing）通过仅渲染当前屏幕「可视窗口（Viewport）」内的十几条 DOM 节点，配合 paddingTop 或 translateY 撑开真实滚动条高度，实现无论数据量多大都稳定保持 60fps 的极致性能。"
      tags={['虚拟列表', 'Virtual List', 'Windowing', '长列表优化', '60FPS', '海量数据']}
      takeaways={[
        '核心公式：startIndex = Math.floor(scrollTop / itemHeight)；visibleCount = Math.ceil(containerHeight / itemHeight)',
        '位移补偿：使用 translateY(startIndex * itemHeight) 或 paddingTop 保证可视元素始终精准定位在视口中',
        '缓冲区 (Buffer)：在可视窗口上下各额外渲染 3~5 项，能够完美消除快速滑动时的突发白屏现象',
        '真实 DOM 数量恒定：数据源哪怕有 1,000,000 条，页面中的 DOM 节点始终只有 15~20 个，彻底释放内存',
      ]}
      pitfalls={[
        '动态高度问题：如果每个列表项高度不固定，需要先使用预估高度渲染，挂载后通过 ResizeObserver 动态测量并缓存实际高度位置（如 react-virtualized 或 @tanstack/react-virtual）',
      ]}
      sourceCode={`import React, { useState, useMemo } from 'react';

const ITEM_HEIGHT = 50;
const VIEWPORT_HEIGHT = 350;

export function VirtualList({ list }) {
  const [scrollTop, setScrollTop] = useState(0);

  const { visibleList, offsetY } = useMemo(() => {
    // 1. 计算起始索引与渲染范围
    const start = Math.floor(scrollTop / ITEM_HEIGHT);
    const count = Math.ceil(VIEWPORT_HEIGHT / ITEM_HEIGHT) + 4; // 包含缓冲区
    const end = Math.min(list.length, start + count);

    return {
      visibleList: list.slice(start, end),
      offsetY: start * ITEM_HEIGHT
    };
  }, [scrollTop, list]);

  return (
    <div
      style={{ height: VIEWPORT_HEIGHT, overflowY: 'auto', position: 'relative' }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      {/* 撑开滚动条总高度 */}
      <div style={{ height: list.length * ITEM_HEIGHT, position: 'relative' }}>
        {/* 仅平移渲染可视区 DOM */}
        <div style={{ transform: \`translateY(\${offsetY}px)\` }}>
          {visibleList.map(item => (
            <div key={item.id} style={{ height: ITEM_HEIGHT }}>
              {item.title}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`}
    >
      <div className="space-y-4">
        {/* 控制与状态指示 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-indigo-600" />
            <span className="font-bold text-xs text-slate-800">
              数据总量：<strong className="text-indigo-600 font-mono">10,000 条记录</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-xs text-slate-600">
              页面当前挂载真实 DOM 节点数：
              <strong className="text-emerald-600 font-mono font-bold ml-1">
                {visibleData.length} 个
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-slate-500">
              ScrollTop: {Math.round(scrollTop)}px (Index #{startIndex})
            </span>
          </div>
        </div>

        {/* 虚拟滚动容器 */}
        <div
          ref={containerRef}
          onScroll={handleScroll}
          style={{ height: `${CONTAINER_HEIGHT}px` }}
          className="bg-slate-50 rounded-2xl border border-slate-300 overflow-y-auto relative shadow-inner scrollbar-thin"
        >
          {/* 撑开滚动条真实总高度的虚拟占位盒子 */}
          <div
            style={{ height: `${totalHeight}px`, width: '100%', position: 'relative' }}
          >
            {/* 只在当前可视视口进行平移渲染 */}
            <div
              style={{
                transform: `translateY(${offsetY}px)`,
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
              }}
              className="space-y-1 p-2"
            >
              {visibleData.map((item) => (
                <div
                  key={item.id}
                  style={{ height: `${ITEM_HEIGHT - 4}px` }}
                  className="bg-white px-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between text-xs hover:border-indigo-300 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 font-mono font-bold flex items-center justify-center text-[11px]">
                      #{item.id}
                    </span>
                    <span className="font-medium text-slate-800">{item.title}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[11px]">
                      {item.category}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {item.timestamp}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DemoContainer>
  );
}
