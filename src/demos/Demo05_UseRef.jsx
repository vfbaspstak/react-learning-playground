import React, { useState, useRef } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Focus, Play, Square, RefreshCw, Hash } from 'lucide-react';

/**
 * 知识点 5：useRef 获取 DOM、存储可变变量
 */
export default function Demo05_UseRef() {
  // 1. 获取 DOM 节点引用
  const inputRef = useRef(null);
  const boxRef = useRef(null);

  // 2. 使用 useRef 保存可变数据（定时器 ID 与渲染无关的数据），改变 ref.current 不会触发组件 Re-render
  const timerRef = useRef(null);
  const clickCountRef = useRef(0);

  // 配合计时器显示的 state
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  // 用一个无关的 state 来测试组件重渲染时 ref 值的持久性
  const [renderCount, setRenderCount] = useState(0);

  const [logs, setLogs] = useState([]);
  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // DOM 操作 1：聚焦与选中文本
  const handleFocus = () => {
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
      addLog(`🎯 操作 DOM: inputRef.current.focus() 执行成功`);
    }
  };

  // DOM 操作 2：直接操作样式（测量尺寸或微调）
  const handleAnimateBox = () => {
    if (boxRef.current) {
      boxRef.current.style.transform = 'scale(1.08) rotate(3deg)';
      boxRef.current.style.backgroundColor = '#818cf8';
      addLog(`🎨 操作 DOM 样式: 修改 boxRef 元素的 transform 与 background`);

      setTimeout(() => {
        if (boxRef.current) {
          boxRef.current.style.transform = 'scale(1) rotate(0deg)';
          boxRef.current.style.backgroundColor = '';
        }
      }, 500);
    }
  };

  // 可变变量应用：秒表计时器（存储 timerId）
  const handleStartTimer = () => {
    if (timerRef.current !== null) return;
    setIsRunning(true);
    addLog('⏱️ 启动秒表：将 setInterval ID 存入 timerRef.current');

    timerRef.current = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
  };

  const handleStopTimer = () => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
      setIsRunning(false);
      addLog('⏹️ 停止秒表：读取 timerRef.current 并执行 clearInterval');
    }
  };

  const handleResetTimer = () => {
    handleStopTimer();
    setSeconds(0);
    addLog('🔄 重置秒表为 0');
  };

  // 记录点击次数（纯内部变量，不触发 re-render）
  const handleSilentClick = () => {
    clickCountRef.current += 1;
    // addLog(`🤫 静默增加 ref 变量: clickCountRef.current = ${clickCountRef.current} (注意：界面不会主动刷新，直到有 State 触发更新)`);
  };

  return (
    <DemoContainer
      number={5}
      title="useRef 获取 DOM 节点与跨渲染持久变量"
      category="四、核心 Hooks 实战"
      description="useRef 返回一个可变的 ref 对象，其 .current 属性被初始化为传入的参数。它有两个核心用途：1. 访问并操控原生 DOM 节点；2. 存储跨渲染周期的可变数据（如定时器 ID），且修改 .current 不会触发组件重新渲染。"
      tags={['useRef', 'DOM 操作', '定时器引用', '持久变量', '不触发渲染']}
      takeaways={[
        'useRef(initialValue) 类似于在 class 组件中的实例属性 (this.myVar)',
        '通过 ref={inputRef} 绑定到 JSX 标签后，inputRef.current 即为底层原生 HTML DOM 节点',
        '修改 ref.current 的值不会像 useState 一样引发组件的重新执行（Re-render）',
        '在组件的整个生命周期中，useRef 返回的对象引用始终保持同一个内存地址不变',
      ]}
      pitfalls={[
        '不要在 JSX 渲染阶段直接读写 ref.current（例如 <div>{ref.current++}</div>），这会导致不可预测的并发渲染问题，只应在事件处理函数或 useEffect 中操作 ref',
        '如果一个数据需要直接展示在 UI 界面上并驱动视图变化，必须使用 useState，不能用 useRef',
      ]}
      sourceCode={`import React, { useRef, useState } from 'react';

export default function RefDemo() {
  // 1. 获取 DOM 节点
  const inputRef = useRef(null);

  // 2. 存储定时器 ID（不触发 Re-render）
  const timerRef = useRef(null);
  const [seconds, setSeconds] = useState(0);

  const focusInput = () => {
    // 直接调用原生 DOM 的 focus 方法
    inputRef.current.focus();
  };

  const startTimer = () => {
    if (timerRef.current) return;
    timerRef.current = setInterval(() => {
      setSeconds(s => s + 1);
    }, 1000);
  };

  const stopTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };

  return (
    <div>
      <input ref={inputRef} placeholder="输入框" />
      <button onClick={focusInput}>聚焦输入框</button>

      <div>计时：{seconds} 秒</div>
      <button onClick={startTimer}>开始</button>
      <button onClick={stopTimer}>暂停</button>
    </div>
  );
}`}
    >
      <div className="space-y-6">
        {/* 用途 1：原生 DOM 操控 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Focus className="w-3.5 h-3.5 text-indigo-600" />
              用途 1：获取 DOM 节点并调用原生方法 (focus, select, style)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                defaultValue="自动选中的文本内容"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={handleFocus}
                className="shrink-0 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition"
              >
                聚焦并选中
              </button>
            </div>

            <div
              ref={boxRef}
              onClick={handleAnimateBox}
              className="p-3 bg-indigo-100/70 border border-indigo-200 rounded-lg text-xs text-indigo-900 font-medium cursor-pointer transition-all duration-300 flex items-center justify-between select-none"
            >
              <span>点击此盒子触发 DOM 动画与变色</span>
              <span className="text-[10px] bg-white px-2 py-0.5 rounded shadow-xs">boxRef</span>
            </div>
          </div>
        </div>

        {/* 用途 2：持久化变量（定时器与计数） */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-indigo-600" />
              用途 2：跨渲染存储可变数据（timerId、点击记录，修改不触发渲染）
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 秒表 */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">秒表 (timerRef.current 保存 ID)</span>
                <span className="font-mono font-bold text-sm text-indigo-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                  {seconds} s
                </span>
              </div>
              <div className="flex items-center gap-2">
                {!isRunning ? (
                  <button
                    onClick={handleStartTimer}
                    className="flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold transition"
                  >
                    <Play className="w-3 h-3" />
                    开始
                  </button>
                ) : (
                  <button
                    onClick={handleStopTimer}
                    className="flex items-center gap-1 px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded text-xs font-semibold transition"
                  >
                    <Square className="w-3 h-3" />
                    暂停
                  </button>
                )}
                <button
                  onClick={handleResetTimer}
                  className="flex items-center gap-1 px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-xs font-semibold transition"
                >
                  <RefreshCw className="w-3 h-3" />
                  重置
                </button>
              </div>
            </div>

            {/* 静默点击计数器 */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">静默 ref 计数器 vs 触发渲染</span>
                <span className="text-[11px] text-slate-500">
                  当前 ref 内部值: <b className="text-indigo-600 font-mono">{clickCountRef.current}</b>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSilentClick}
                  className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded text-xs font-semibold transition"
                >
                  +1 (静默累加，不刷视图)
                </button>
                <button
                  onClick={() => {
                    setRenderCount((c) => c + 1);
                    addLog(`🔄 手动触发组件 Re-render (renderCount = ${renderCount + 1})，界面同步刷新显示最新的 ref.current 值`);
                  }}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-900 text-white rounded text-xs font-semibold transition"
                >
                  强制重渲染 ({renderCount})
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 调试日志终端 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} />
      </div>
    </DemoContainer>
  );
}
