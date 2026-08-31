import React, { useState, useEffect, useCallback, useRef } from 'react';
import DemoContainer from '../components/DemoContainer';
 import LogConsole from '../components/LogConsole';
 import { Activity, Play, RefreshCw, Power } from 'lucide-react';

/**
 * 完整模拟生命周期的子组件
 */
function LifecycleVisualizer({ name, onLog }) {
  const [internalState, setInternalState] = useState(1);
  const onLogRef = useRef(onLog);
  onLogRef.current = onLog;

  // 1. 对应 class 的 componentDidMount (空依赖)
  useEffect(() => {
    onLogRef.current?.(`🟢 [阶段 1: 挂载 Mount] componentDidMount: 组件初次渲染并完成 DOM 挂载`);

    // 对应 class 的 componentWillUnmount (返回清理函数)
    return () => {
      onLogRef.current?.(`🔴 [阶段 3: 卸载 Unmount] componentWillUnmount: 组件即将从 DOM 移除销毁`);
    };
  }, []);

  // 2. 对应 class 的 componentDidUpdate (监听 internalState)
  useEffect(() => {
    onLogRef.current?.(`🔄 [阶段 2: 更新 Update] componentDidUpdate: internalState 变更为 ${internalState}`);
  }, [internalState]);

  // 3. 对应 class 的 componentDidUpdate (监听父级传递的 props: name)
  useEffect(() => {
    onLogRef.current?.(`📦 [阶段 2: Props 更新] 接收到新的父级 Prop name: "${name}"`);
  }, [name]);

  return (
    <div className="p-4 bg-white border border-indigo-200 rounded-xl shadow-xs space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-bold text-xs text-indigo-900">活跃观察组件: {name}</span>
        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
          状态: 存活中
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-600">内部状态 State: <b className="font-mono text-indigo-600">{internalState}</b></span>
        <button
          onClick={() => setInternalState((s) => s + 1)}
          className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold"
        >
          触发 State 更新 (+1)
        </button>
      </div>
    </div>
  );
}

/**
 * 主演示组件
 */
export default function Demo10_FunctionLifecycle() {
  const [mounted, setMounted] = useState(true);
  const [componentName, setComponentName] = useState('React 学习模块');
  const [logs, setLogs] = useState([]);

  const addLog = useCallback((msg) => {
    setLogs((prev) => [`${msg}`, ...prev.slice(0, 20)]);
  }, []);

  return (
    <DemoContainer
      number={10}
      title="函数组件生命周期思维模型"
      category="四、核心 Hooks 实战"
      description="在函数组件与 Hooks 时代，我们不再用 Class 组件的生命周期钩子（如 componentDidMount）思考，而是转变为「数据同步与副作用生命周期」思维。本节展示 Mount、Update、Unmount 与 useEffect 的精确映射关系与时序流程。"
      tags={['生命周期', 'Mount', 'Update', 'Unmount', '心智模型']}
      takeaways={[
        '挂载阶段 (Mount)：执行函数体 -> 返回 JSX -> 浏览器绘制 DOM -> 执行 useEffect([], ...)',
        '更新阶段 (Update)：State/Props 变更 -> 重新执行函数体 -> 比对 Diff -> DOM 更新 -> 先执行上次 Effect 的清理函数 -> 执行本次 useEffect([deps], ...)',
        '卸载阶段 (Unmount)：组件从 DOM 树移除 -> 最终执行 useEffect 的 return 清理函数',
      ]}
      pitfalls={[
        'React 18 在开发模式开启 StrictMode 时，挂载期会故意执行两次 Mount -> Unmount -> Mount，目的是为了测试清理函数是否能正确清除副作用',
      ]}
      sourceCode={`// 函数组件生命周期的三种典型写法：
import React, { useState, useEffect } from 'react';

export default function LifecycleDemo({ propValue }) {
  const [state, setState] = useState(0);

  // 1. 模拟 componentDidMount (只在挂载时运行一次)
  useEffect(() => {
    console.log('Mount: 挂载完成');
  }, []);

  // 2. 模拟 componentDidUpdate (挂载和依赖项 state 改变时运行)
  useEffect(() => {
    console.log('Update: state 变更', state);
  }, [state]);

  // 3. 模拟 componentWillUnmount (在组件销毁前运行)
  useEffect(() => {
    return () => {
      console.log('Unmount: 组件销毁卸载');
    };
  }, []);

  return <div>生命周期示例</div>;
}`}
    >
      <div className="space-y-4">
        {/* 控制条 */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setMounted((m) => !m);
                addLog(mounted ? '🔴 [外部触发] 销毁并卸载组件' : '🟢 [外部触发] 创建并挂载组件');
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                mounted
                  ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              {mounted ? '卸载销毁组件 (Unmount)' : '重新挂载组件 (Mount)'}
            </button>

            <button
              onClick={() => {
                const names = ['React 核心精讲', '前端工程化', 'Vite 实践', 'Hooks 设计模式'];
                const next = names[(names.indexOf(componentName) + 1) % names.length];
                setComponentName(next);
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
            >
              改变父级 Prop 传入
            </button>
          </div>
        </div>

        {/* 活跃组件展示区 */}
        {mounted ? (
          <LifecycleVisualizer name={componentName} onLog={addLog} />
        ) : (
          <div className="p-6 bg-slate-100 border border-slate-200 rounded-xl text-center text-xs text-slate-500 italic">
            组件已完全卸载 (已执行 componentWillUnmount 清理操作)
          </div>
        )}

        {/* 时序日志 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="生命周期钩子触发时序流" />
      </div>
    </DemoContainer>
  );
}
