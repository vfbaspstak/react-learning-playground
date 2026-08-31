import React, { useState, useMemo, useCallback, memo } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Zap, Cpu, Flame, RefreshCcw } from 'lucide-react';

/**
 * 经过 React.memo 包裹的优化子组件
 * 只有当 props (onAction 或 text) 发生浅比较改变时，才会重新渲染！
 */
const OptimizedChild = memo(function OptimizedChild({ text, onAction, renderColor = 'border-emerald-300' }) {
  // 记录自身重渲染渲染次数
  const renderTime = new Date().toLocaleTimeString();

  return (
    <div className={`p-3.5 bg-white border-2 ${renderColor} rounded-xl shadow-xs space-y-2`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-800">🚀 React.memo 子组件</span>
        <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-mono font-medium">
          最近渲染: {renderTime}
        </span>
      </div>
      <p className="text-xs text-slate-600">展示文本: <b className="text-indigo-600">{text}</b></p>
      <button
        onClick={onAction}
        className="w-full px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition"
      >
        触发 useCallback 回调
      </button>
    </div>
  );
});

/**
 * 未经优化的普通子组件（每次父组件渲染都会无条件重新渲染）
 */
function RegularChild({ text, onAction }) {
  const renderTime = new Date().toLocaleTimeString();

  return (
    <div className="p-3.5 bg-white border-2 border-rose-300 rounded-xl shadow-xs space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-800">⚠️ 未加 memo 的普通子组件</span>
        <span className="text-[10px] text-rose-700 bg-rose-50 px-2 py-0.5 rounded font-mono font-medium">
          最近渲染: {renderTime}
        </span>
      </div>
      <p className="text-xs text-slate-600">展示文本: <b className="text-slate-700">{text}</b></p>
      <button
        onClick={onAction}
        className="w-full px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold transition"
      >
        触发普通回调
      </button>
    </div>
  );
}

/**
 * 模拟耗时 CPU 大计算函数（阶乘/斐波那契/数据过滤）
 */
function slowCalculation(num) {
  let result = 0;
  // 模拟消耗 CPU 时间的大循环
  for (let i = 0; i < 20000000; i++) {
    result += 1;
  }
  return num * 100 + (result % 10);
}

/**
 * 主演示组件
 */
export default function Demo08_PerformanceOptimization() {
  const [count, setCount] = useState(1);
  const [darkTheme, setDarkTheme] = useState(false);
  const [childText, setChildText] = useState('子组件稳定 Prop');
  const [logs, setLogs] = useState([]);

  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // 1. useMemo 缓存计算值：只有 count 改变时才重新计算，切换 darkTheme 时直接复用上次缓存结果
  const memoizedCalculatedValue = useMemo(() => {
    addLog(`⏳ 【useMemo 执行】进行高耗时 CPU 计算: slowCalculation(${count})`);
    return slowCalculation(count);
  }, [count]);

  // 2. useCallback 缓存函数引用：依赖为空数组，在组件生命周期中始终保持同一个函数内存地址
  const memoizedCallback = useCallback(() => {
    addLog(`✅ 点击了被 useCallback 缓存的回调函数`);
  }, []);

  // 未缓存的普通函数（每次 Demo08 渲染都会生成一个全新的匿名函数引用）
  const normalCallback = () => {
    addLog(`⚠️ 点击了普通未缓存函数`);
  };

  return (
    <DemoContainer
      number={8}
      title="React 性能优化三剑客 (useMemo / useCallback / memo)"
      category="六、性能优化与封装"
      description="React 默认每次父组件渲染都会级联重新渲染所有子组件并重新执行函数体内所有计算。通过 React.memo（组件缓存）、useMemo（计算值缓存）、useCallback（函数引用缓存）构筑精细的性能优化防线。"
      tags={['useMemo', 'useCallback', 'React.memo', '性能优化', '引用相等性']}
      takeaways={[
        'React.memo(Component)：对 props 进行浅比较 (Object.is)，props 未变则跳过子组件渲染',
        'useMemo(() => compute(a), [a])：缓存耗时计算结果，仅当依赖项改变时才重新计算',
        'useCallback(fn, deps)：缓存函数对象的内存引用，避免每次渲染都生成新函数导致子组件 memo 缓存失效',
        '过度优化反而是负优化：简单的计算和无 props 传递的小组件无需刻意使用 useMemo/useCallback',
      ]}
      pitfalls={[
        '如果子组件用了 React.memo，但父组件传递了一个未加 useCallback 的内联函数 onClick={() => {}}，每次渲染生成新函数引用将导致 memo 完全失效！',
        'useMemo 的依赖数组必须包含计算中用到的所有响应式变量，遗漏依赖会导致读取到陈旧值（Stale State）',
      ]}
      sourceCode={`import React, { useState, useMemo, useCallback, memo } from 'react';

// 1. 使用 React.memo 避免不必要的子组件 Re-render
const ChildComponent = memo(({ onAction }) => {
  console.log('Child rendered');
  return <button onClick={onAction}>点击</button>;
});

export default function PerformanceDemo() {
  const [count, setCount] = useState(0);
  const [otherState, setOtherState] = useState(false);

  // 2. useMemo 缓存重计算结果
  const expensiveResult = useMemo(() => {
    return expensiveCalculation(count);
  }, [count]);

  // 3. useCallback 缓存传递给 Child 的函数引用
  const handleAction = useCallback(() => {
    console.log('Action triggered');
  }, []); // 依赖为空，引用恒定不变

  return (
    <div>
      <ChildComponent onAction={handleAction} />
      <button onClick={() => setOtherState(!otherState)}>
        改变无关状态 (子组件不会重渲染)
      </button>
    </div>
  );
}`}
    >
      <div className="space-y-4">
        {/* 区域 1：useMemo 耗时计算对比 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-indigo-600" />
              1. useMemo 缓存耗时计算测试
            </span>
            <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
              计算结果: {memoizedCalculatedValue}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                setCount((c) => c + 1);
                addLog(`⚡ 修改计算依赖 count: ${count} -> ${count + 1} (触发重新计算)`);
              }}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition"
            >
              增加计算基数 (+1)
            </button>

            <button
              onClick={() => {
                setDarkTheme((prev) => !prev);
                addLog(`⚡ 切换无关状态 darkTheme -> ${!darkTheme} (注意观察：耗时计算直接复用缓存，不会重新执行！)`);
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold transition"
            >
              触发父级无关渲染 (主题: {darkTheme ? 'Dark' : 'Light'})
            </button>
          </div>
        </div>

        {/* 区域 2：React.memo 与 useCallback 协同生效机制 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 优化后的子组件 */}
          <OptimizedChild
            text={childText}
            onAction={memoizedCallback}
          />

          {/* 未优化的子组件 */}
          <RegularChild
            text={childText}
            onAction={normalCallback}
          />
        </div>

        {/* 调试日志终端 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="性能缓存触发与渲染日志" />
      </div>
    </DemoContainer>
  );
}
