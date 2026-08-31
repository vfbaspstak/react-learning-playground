import React, { useState, useEffect, useRef, useCallback } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Timer, Search, Activity, Sliders, CheckCircle2 } from 'lucide-react';

/**
 * 1. 自定义防抖 Hook：useDebounce
 * 在 delay 毫秒内连续变化只取最后一次有效值（适合：输入框实时联想搜索）
 */
function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // 清理函数：如果 value 在 delay 时间内再次变动，取消上一次定时器
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

/**
 * 2. 自定义节流 Hook：useThrottle
 * 在 interval 毫秒内固定频率只执行一次（适合：滚动、页面缩放 resize 监听）
 */
function useThrottle(value, interval = 600) {
  const [throttledValue, setThrottledValue] = useState(value);
  const lastExecuted = useRef(Date.now());

  useEffect(() => {
    const elapsed = Date.now() - lastExecuted.current;

    if (elapsed >= interval) {
      lastExecuted.current = Date.now();
      setThrottledValue(value);
    } else {
      const timer = setTimeout(() => {
        lastExecuted.current = Date.now();
        setThrottledValue(value);
      }, interval - elapsed);

      return () => clearTimeout(timer);
    }
  }, [value, interval]);

  return throttledValue;
}

/**
 * 知识点 34：防抖 (Debounce) 与节流 (Throttle) 的 React 级深度封装
 */
export default function Demo34_DebounceThrottle() {
  const [inputVal, setInputVal] = useState('');
  const debouncedSearch = useDebounce(inputVal, 600);

  const [mouseMoves, setMouseMoves] = useState(0);
  const throttledMoves = useThrottle(mouseMoves, 500);

  const [logs, setLogs] = useState([]);
  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // 监听防抖触发
  useEffect(() => {
    if (debouncedSearch) {
      addLog(`🔍 [useDebounce 触发] 发起后台 API 联想搜索请求 ➔ "${debouncedSearch}"`);
    }
  }, [debouncedSearch]);

  // 监听节流触发
  useEffect(() => {
    if (throttledMoves > 0) {
      addLog(`⚡ [useThrottle 触发] 节流捕获鼠标滑动计数 ➔ ${throttledMoves} 次`);
    }
  }, [throttledMoves]);

  return (
    <DemoContainer
      number={34}
      title="防抖 (useDebounce) 与节流 (useThrottle) 的 Hook 封装"
      category="四、核心 Hooks 实战"
      description="在 React 中直接使用普通的 lodash.debounce 会因为组件每次重新渲染导致函数闭包被反复重新创建而失效。通过封装专用的 React 自定义 Hook，将防抖与节流状态化、生命周期化，是开发高性能输入联想、窗口滚动、拖拽监听的必备技能。"
      tags={['useDebounce', 'useThrottle', '防抖节流', '自定义Hook', '搜索优化', '事件流']}
      takeaways={[
        '防抖 (Debounce)：当事件停止触发并在指定延迟（如 500ms）后才执行一次。典型场景：搜索框实时联想、窗口 Resize 停止后重新计算',
        '节流 (Throttle)：在一段持续时间（如 500ms）内，无论事件触发多少次，有规律地以固定频率执行一次。典型场景：页面长滚动监听、拖拽坐标更新',
        'React 避坑：利用 useEffect 的 cleanup return 清除 clearTimeout 是实现防抖最纯粹、最声明式的方案',
      ]}
      pitfalls={[
        '千万不要在组件渲染体内写 const debouncedFn = debounce(fn, 500)，必须使用 useRef 或 useCallback 包裹，否则每次渲染都会新建一个全新的防抖实例导致防抖彻底失效！',
      ]}
      sourceCode={`import { useState, useEffect, useRef } from 'react';

// 1. 防抖 Hook
export function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // 每次值变化时取消上一个定时器
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

// 2. 消费使用
export default function SearchInput() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 500);

  useEffect(() => {
    if (debouncedQuery) {
      // 只有用户停止输入 500ms 后才会触发搜索请求！
      fetchSearchResults(debouncedQuery);
    }
  }, [debouncedQuery]);

  return <input value={query} onChange={e => setQuery(e.target.value)} />;
}`}
    >
      <div className="space-y-4">
        {/* 场景 1：输入框防抖 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Search className="w-4 h-4 text-indigo-600" />
              1. 搜索框输入防抖 (useDebounce 延迟 600ms)
            </span>
          </div>

          <div className="space-y-2">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="请快速连续打字测试..."
              className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block text-[11px]">即时输入的 rawState（高频触发）：</span>
                <span className="font-mono font-bold text-slate-800">{inputVal || '(空)'}</span>
              </div>

              <div className="p-2.5 bg-indigo-50 rounded-lg border border-indigo-200">
                <span className="text-indigo-600 block text-[11px]">防抖生效值 debouncedState（600ms 后）：</span>
                <span className="font-mono font-bold text-indigo-800">{debouncedSearch || '(等待输入完毕...)'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 场景 2：滑块/鼠标节流 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-600" />
              2. 高频事件节流 (useThrottle 限制每 500ms 最多响应 1 次)
            </span>
          </div>

          <div
            onMouseMove={() => setMouseMoves((c) => c + 1)}
            className="p-5 bg-emerald-50/70 border border-emerald-200 rounded-xl text-center cursor-pointer select-none space-y-2"
          >
            <span className="text-xs text-emerald-900 font-bold block">
              🖱️ 在此处连续晃动鼠标，对比原生触发频率与节流频率
            </span>

            <div className="flex items-center justify-center gap-6 text-xs font-mono">
              <span className="text-slate-600">原生晃动触发：<strong className="text-rose-600">{mouseMoves} 次</strong></span>
              <span className="text-slate-600">节流执行捕获：<strong className="text-emerald-700 font-bold">{throttledMoves} 次</strong></span>
            </div>
          </div>
        </div>

        {/* 日志追踪 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="防抖与节流执行事件流水线" />
      </div>
    </DemoContainer>
  );
}
