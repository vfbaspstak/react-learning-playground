import React, { useState, useEffect, useCallback, useRef } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Timer, Power, RefreshCw } from 'lucide-react';

/**
 * 子组件：具有完整生命周期副作用演示的计时器组件
 */
function TimerChild({ intervalMs = 1000, onLog }) {
  const [seconds, setSeconds] = useState(0);
  const onLogRef = useRef(onLog);
  onLogRef.current = onLog;

  // 1. 模拟组件挂载 (Mount) 与 卸载清理 (Unmount Cleanup)
  useEffect(() => {
    onLogRef.current?.(`🟢 【挂载 Mount】TimerChild 子组件已挂载，开启 setInterval 计时器 (每 ${intervalMs}ms 触发)`);

    const timerId = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, intervalMs);

    // 卸载或依赖项变更时执行清理函数
    return () => {
      onLogRef.current?.(`🔴 【卸载 Unmount / 清理 Cleanup】清除旧的 setInterval 计时器 [ID: ${timerId}]`);
      clearInterval(timerId);
    };
  }, [intervalMs]); // 依赖项：当 intervalMs 变化时，会先执行清理函数，再重新执行 Effect

  // 2. 监听 seconds 状态更新 (Update)
  useEffect(() => {
    if (seconds > 0) {
      onLogRef.current?.(`🔄 【更新 Update】seconds 发生改变：当前计时 = ${seconds}s`);
    }
  }, [seconds]);

  return (
    <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-indigo-600 animate-pulse" />
          <span className="font-bold text-xs text-indigo-900">活跃子组件计时器：</span>
          <span className="font-mono text-sm bg-white px-2 py-0.5 rounded border border-indigo-200 font-bold text-indigo-700">
            {seconds} 秒
          </span>
        </div>
        <span className="text-[10px] text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-medium">
          运行中 (已挂载)
        </span>
      </div>
    </div>
  );
}

/**
 * 主演示组件
 */
export default function Demo04_EffectLifecycle() {
  const [showChild, setShowChild] = useState(true);
  const [intervalMs, setIntervalMs] = useState(1000);
  const [unrelatedCount, setUnrelatedCount] = useState(0);
  const [logs, setLogs] = useState([]);

  const addLog = useCallback((msg) => {
    setLogs((prev) => [`${msg}`, ...prev.slice(0, 20)]);
  }, []);

  // 演示父组件自身的无依赖 Effect (每次 Render 都执行) vs 空依赖数组 (只执行一次)
  useEffect(() => {
    addLog(`✨ [父组件 初始渲染] useEffect [] 执行完成`);
  }, [addLog]);

  return (
    <DemoContainer
      number={4}
      title="useEffect 副作用与生命周期全解析"
      category="四、核心 Hooks 实战"
      description="useEffect 让函数组件拥有执行副作用的能力（如数据请求、DOM 手动修改、事件订阅、定时器）。依赖数组决定了副作用的执行时机，返回的清理函数（Cleanup Function）则用于防止内存泄漏。"
      tags={['useEffect', '依赖项', '清理函数', '生命周期', '内存防漏']}
      takeaways={[
        '不传依赖数组：每次组件渲染都会执行（容易产生死循环，需慎用）',
        '空依赖数组 []：仅在组件初次挂载（Mount）完成后执行一次',
        '有依赖数组 [a, b]：初次挂载以及依赖项之一发生变化（浅比较 !==）时执行',
        '返回的清理函数：在组件卸载（Unmount）前，以及下一次 Effect 执行之前被调用，用于取消订阅、移除事件监听、清除定时器',
      ]}
      pitfalls={[
        '在 useEffect 中修改状态却未正确配置依赖项，极易导致无限死循环渲染',
        '在 Effect 中声明了 setInterval / addEventListener，若忘记在 return 清理函数中清除，会导致严重的内存泄漏与重复绑定',
      ]}
      sourceCode={`import React, { useState, useEffect } from 'react';

export default function EffectDemo() {
  const [count, setCount] = useState(0);

  // 1. 空依赖数组 []：仅在挂载时运行一次（类似 componentDidMount）
  useEffect(() => {
    console.log('组件已挂载');
  }, []);

  // 2. 指定依赖项 [count]：挂载及 count 改变时运行
  useEffect(() => {
    console.log('count 变更为:', count);
  }, [count]);

  // 3. 带清理函数的副作用（定时器、事件监听）：防止内存泄漏
  useEffect(() => {
    const timer = setInterval(() => {
      console.log('Tick');
    }, 1000);

    // 返回清理函数：在依赖变更或组件卸载前自动执行
    return () => {
      console.log('清除定时器，避免内存泄漏');
      clearInterval(timer);
    };
  }, []);

  return (
    <button onClick={() => setCount(c => c + 1)}>
      点击计数: {count}
    </button>
  );
}`}
    >
      <div className="space-y-4">
        {/* 控制面板 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setShowChild((prev) => !prev);
                  addLog(showChild ? '⚡ 用户手动销毁 (Unmount) 子组件' : '⚡ 用户重新挂载 (Mount) 子组件');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  showChild
                    ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {showChild ? '卸载子组件 (触发 Cleanup)' : '挂载子组件 (触发 Mount)'}
              </button>

              <button
                onClick={() => {
                  const newInterval = intervalMs === 1000 ? 500 : 1000;
                  setIntervalMs(newInterval);
                  addLog(`⚡ 更改依赖项 intervalMs: ${intervalMs}ms -> ${newInterval}ms (将触发先清理旧 Effect 再运行新 Effect)`);
                }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
              >
                切换定时速率 (当前: {intervalMs}ms)
              </button>
            </div>

            <button
              onClick={() => {
                setUnrelatedCount((c) => c + 1);
                addLog(`⚡ 触发父组件无关 State 更新 (unrelatedCount = ${unrelatedCount + 1})，子组件因依赖项未变不会重新触发挂载 Effect`);
              }}
              className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-semibold transition"
            >
              <RefreshCw className="w-3 h-3" />
              无关更新 ({unrelatedCount})
            </button>
          </div>
        </div>

        {/* 子组件挂载区 */}
        {showChild ? (
          <TimerChild intervalMs={intervalMs} onLog={addLog} />
        ) : (
          <div className="p-4 bg-slate-100 border border-slate-200 rounded-xl text-center text-xs text-slate-500 italic">
            子组件当前已被卸载 (Unmounted)，相关的定时器已由清理函数彻底注销。
          </div>
        )}

        {/* 实时生命周期日志 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="useEffect 生命周期执行时序追踪" />
      </div>
    </DemoContainer>
  );
}
