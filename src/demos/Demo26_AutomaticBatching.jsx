import React, { useState, useRef, useCallback, memo } from 'react';
import { flushSync } from 'react-dom';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Layers, Zap, Flame, Cpu, Clock, RefreshCcw, Sparkles } from 'lucide-react';

/**
 * 目标受测子组件：只接收 count 与 flag
 * 使用 React.memo 隔绝父级日志状态干扰，精准追踪批处理下的实际 Re-render 次数
 */
const BatchedTargetCard = memo(function BatchedTargetCard({ count, flag }) {
  const renderCountRef = useRef(0);
  renderCountRef.current += 1;

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
          </span>
          <span className="font-bold text-xs text-slate-800">目标渲染观测组件 (Batched Target Component)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-500">受测组件累计实际渲染:</span>
          <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full font-mono font-bold border border-indigo-200">
            {renderCountRef.current} 次
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-xl text-center">
          <span className="text-xs text-indigo-700 font-bold block mb-1">State: Count</span>
          <span className="text-2xl font-black font-mono text-indigo-900">{count}</span>
        </div>

        <div className="p-3.5 bg-purple-50/70 border border-purple-200 rounded-xl text-center">
          <span className="text-xs text-purple-700 font-bold block mb-1">State: Flag</span>
          <span className="text-2xl font-black font-mono text-purple-900">{flag ? 'TRUE' : 'FALSE'}</span>
        </div>
      </div>
    </div>
  );
});

/**
 * 知识点 26：React 18 自动批处理 (Automatic Batching) 与 flushSync
 */
export default function Demo26_AutomaticBatching() {
  const [count, setCount] = useState(0);
  const [flag, setFlag] = useState(false);
  const [logs, setLogs] = useState([]);
  const [resetKey, setResetKey] = useState(0);

  const addLog = useCallback((msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  }, []);

  // 1. 同步合成事件中的批处理（React 17 与 18 均支持）
  const handleSyncBatched = () => {
    addLog('⚡ [同步事件] 连续调用 setCount 与 setFlag...');
    setCount((c) => c + 1);
    setFlag((f) => !f);
    addLog('✨ [同步批处理] 两次状态更新在合成事件中自动合并为 1 次 Render！');
  };

  // 2. 在 setTimeout 宏任务中触发多次 setState（React 18 核心新特性：异步自动批处理）
  const handleAsyncBatched = () => {
    addLog('🚀 [宏任务] 触发 setTimeout(50ms) 异步更新...');
    setTimeout(() => {
      // React 18 自动批处理：即使在异步宏任务中，这两个更新也会合并为 1 次 Render
      setCount((c) => c + 1);
      setFlag((f) => !f);
      addLog('✨ [React 18 自动批处理] setTimeout 内部连续调用 2 次 setState，成功合并为 1 次 Render！');
    }, 50);
  };

  // 3. 在 Promise 微任务中触发多次 setState（React 18 自动批处理）
  const handlePromiseBatched = () => {
    addLog('🚀 [微任务] 触发 Promise.then 异步更新...');
    Promise.resolve().then(() => {
      setCount((c) => c + 1);
      setFlag((f) => !f);
      addLog('✨ [React 18 自动批处理] Promise.then 内部连续调用 2 次 setState，同样合并为 1 次 Render！');
    });
  };

  // 4. 使用 flushSync 强制退出批处理，立即同步更新 DOM
  const handleFlushSync = () => {
    addLog('🔥 [flushSync] 强制退出批处理，逐一同步刷新 DOM...');
    setTimeout(() => {
      // 强制同步触发第 1 次 Render 并刷新 DOM
      flushSync(() => {
        setCount((c) => c + 1);
      });

      // 强制同步触发第 2 次 Render 并刷新 DOM
      flushSync(() => {
        setFlag((f) => !f);
      });

      addLog('🔄 [flushSync] 两次更新已强制同步执行，分别触发了 2 次独立 Render！');
    }, 50);
  };

  // 重置状态
  const handleReset = () => {
    setCount(0);
    setFlag(false);
    setResetKey((k) => k + 1);
    setLogs([]);
  };

  return (
    <DemoContainer
      number={26}
      title="React 18 自动批处理 (Automatic Batching) 与 flushSync"
      category="八、React 18 与底层机制"
      description="在 React 17 及更早版本中，批处理（Batching）仅发生在 React 的合成事件处理器中；而在 Promises、setTimeout、原生事件监听器中多次调用 setState 会触发多次重复渲染。React 18 开启了全自动批处理（Automatic Batching），无论在任何异步上下文中都会自动合并更新。同时提供了 flushSync API 用于在极端需要立即读取更新后 DOM 尺寸时强制退出批处理。"
      tags={['自动批处理', 'Automatic Batching', 'flushSync', 'React 18', '渲染性能']}
      takeaways={[
        '自动批处理（Automatic Batching）：React 将同一个事件循环（或宏/微任务）中的多次 setState 自动合并为单次重新渲染，显著提升性能',
        'React 18 覆盖范围：无论是 setTimeout、Promise.then、fetch 回调还是原生 addEventListener，全部默认享受自动批处理',
        'flushSync(() => { ... })：让包装内的状态更新立即同步生效并刷新 DOM，通常只在操作 DOM 测量位置等极少数特殊场景下使用',
      ]}
      pitfalls={[
        '过度滥用 flushSync 会彻底破坏 React 的并发性能优化策略，引发主线程掉帧与不必要的额外布局重排',
      ]}
      sourceCode={`import React, { useState } from 'react';
import { flushSync } from 'react-dom';

export default function BatchingDemo() {
  const [count, setCount] = useState(0);
  const [flag, setFlag] = useState(false);

  // 1. React 18 默认自动批处理 (无论是否在异步宏/微任务中)
  const handleBatch = () => {
    setTimeout(() => {
      // 两次更新只会触发 1 次重新渲染！
      setCount(c => c + 1);
      setFlag(f => !f);
    }, 100);
  };

  // 2. 强制退出批处理，立即同步更新 DOM
  const handleFlushSync = () => {
    // 强制立即渲染第 1 次并更新真实 DOM
    flushSync(() => {
      setCount(c => c + 1);
    });
    // 强制立即渲染第 2 次并更新真实 DOM
    flushSync(() => {
      setFlag(f => !f);
    });
  };

  return (
    <div>
      <p>Count: {count} | Flag: {String(flag)}</p>
      <button onClick={handleBatch}>自动批处理 (1次渲染)</button>
      <button onClick={handleFlushSync}>flushSync 强制同步 (2次渲染)</button>
    </div>
  );
}`}
    >
      <div className="space-y-4">
        {/* 受测目标组件卡片 */}
        <BatchedTargetCard key={resetKey} count={count} flag={flag} />

        {/* 交互操作栏 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-indigo-600" />
              对比实验：各类场景下的批处理与渲染机制
            </span>
            <button
              onClick={handleReset}
              className="px-2.5 py-1 text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg flex items-center gap-1 transition"
            >
              <RefreshCcw className="w-3 h-3" /> 重置状态与计数
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={handleSyncBatched}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                1. 同步事件批处理 (React 17+18)
              </span>
              <span className="bg-indigo-500/50 px-2 py-0.5 rounded text-[10px] font-mono">+1 次 Render</span>
            </button>

            <button
              onClick={handleAsyncBatched}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                2. setTimeout 宏任务自动批处理 (React 18)
              </span>
              <span className="bg-blue-500/50 px-2 py-0.5 rounded text-[10px] font-mono">+1 次 Render</span>
            </button>

            <button
              onClick={handlePromiseBatched}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-xs transition flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                3. Promise 微任务自动批处理 (React 18)
              </span>
              <span className="bg-purple-500/50 px-2 py-0.5 rounded text-[10px] font-mono">+1 次 Render</span>
            </button>

            <button
              onClick={handleFlushSync}
              className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shadow-xs transition flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" />
                4. flushSync 强制同步 (退出批处理)
              </span>
              <span className="bg-amber-500/50 px-2 py-0.5 rounded text-[10px] font-mono">+2 次 Render</span>
            </button>
          </div>
        </div>

        {/* 调试日志 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="批处理渲染与 DOM 刷新追踪控制台" />
      </div>
    </DemoContainer>
  );
}
