import React, { useState, memo, useMemo, useCallback, useRef } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { RefreshCcw, AlertTriangle, ShieldCheck, Cpu, Zap } from 'lucide-react';

/**
 * 带有 memo 浅比较的子组件 A：接收对象 Prop
 */
const ChildWithObjectProp = memo(function ChildWithObjectProp({ config, isMemoFixed }) {
  const renderCountRef = useRef(0);
  renderCountRef.current += 1;

  return (
    <div className={`p-4 bg-white border rounded-xl space-y-2 text-xs transition-all ${
      isMemoFixed ? 'border-emerald-200 shadow-xs' : 'border-amber-300 bg-amber-50/20'
    }`}>
      <div className="flex items-center justify-between">
        <span className="font-bold text-slate-800 flex items-center gap-1.5">
          <Cpu className={`w-4 h-4 ${isMemoFixed ? 'text-emerald-600' : 'text-amber-600'}`} />
          Child A (接收对象 Prop)
        </span>
        <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
          isMemoFixed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
        }`}>
          {isMemoFixed ? '🛡️ useMemo 已生效' : '⚠️ 内联新对象 ({} !== {})'}
        </span>
      </div>
      <p className="text-slate-500">
        {isMemoFixed
          ? '通过 useMemo 锁定对象内存地址，React.memo 浅比较通过，成功跳过本次 Re-render！'
          : '每次父组件重新渲染都会生成全新内存地址的对象，导致 React.memo 浅比较失效！'}
      </p>
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 font-mono text-[11px]">
        <span className="text-slate-500">theme: <strong>{config.theme}</strong></span>
        <span className="text-slate-600">实际渲染累计: <strong className={isMemoFixed ? 'text-emerald-600' : 'text-amber-600'}>{renderCountRef.current}</strong> 次</span>
      </div>
    </div>
  );
});

/**
 * 带有 memo 浅比较的子组件 B：接收稳定基础类型 Prop
 */
const ChildWithPrimitiveProp = memo(function ChildWithPrimitiveProp({ theme }) {
  const renderCountRef = useRef(0);
  renderCountRef.current += 1;

  return (
    <div className="p-4 bg-white border border-indigo-200 rounded-xl space-y-2 text-xs shadow-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold text-slate-800 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-indigo-600" />
          Child B (接收基础类型 Prop)
        </span>
        <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-mono font-bold">
          基础类型按值比较
        </span>
      </div>
      <p className="text-slate-500">
        接收基础类型（string / number / boolean），只要值相等（"dark" === "dark"），React.memo 完美跳过渲染！
      </p>
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 font-mono text-[11px]">
        <span className="text-slate-500">theme: <strong>{theme}</strong></span>
        <span className="text-slate-600">实际渲染累计: <strong className="text-indigo-600">{renderCountRef.current}</strong> 次</span>
      </div>
    </div>
  );
});

/**
 * 主演示组件
 */
export default function Demo25_RenderMechanism() {
  const [parentCount, setParentCount] = useState(0);
  const [theme] = useState('dark');
  const [useMemoFix, setUseMemoFix] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = useCallback((msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  }, []);

  // 1. 产生引用陷阱的对象：每次父组件渲染都生成全新的内存地址对象 {} !== {}
  const inlineConfig = { theme };

  // 2. 使用 useMemo 解决引用陷阱的稳定对象引用
  const memoizedConfig = useMemo(() => ({ theme }), [theme]);

  const handleParentRender = () => {
    const next = parentCount + 1;
    setParentCount(next);
    if (useMemoFix) {
      addLog(`🔄 [父组件更新 parentCount=${next}] 🛡️ 开启了 useMemo：Child A (对象引用相同) 和 Child B (基础值未变) 均跳过 Re-render！`);
    } else {
      addLog(`🔄 [父组件更新 parentCount=${next}] ⚠️ 未开启 useMemo：Child A 因内联对象地址不同 ({} !== {}) 触发 Re-render；Child B 基础类型跳过！`);
    }
  };

  return (
    <DemoContainer
      number={25}
      title="渲染机制深度剖析与 React.memo 引用失效陷阱"
      category="六、性能优化与封装"
      description="React 组件重新渲染的根本原因是：1. 自身的 State 发生变化；2. 消费的 Context 发生变化；3. 父组件发生重新渲染（默认会级联重新执行全部子组件）。JavaScript 中对象与函数的引用特性（{} !== {}、[] !== []）常导致 React.memo 浅比较保护形同虚设。"
      tags={['Re-render', '引用相等性', 'Diff 原理', 'React.memo 失效', 'Object.is']}
      takeaways={[
        'React.memo 默认使用 Object.is 对每个 prop 进行浅比较（Shallow Compare）',
        '基础类型（string, number, boolean）按值比较；引用类型（object, array, function）按内存地址引用比较',
        '如果在 JSX 中写 inline 对象 <Child style={{ color: "red" }} />，每次渲染生成新对象地址，必破 memo 缓存！',
        '解决方案：使用 useMemo 固化对象/数组引用，使用 useCallback 固化函数引用，或将大对象拆解为基础类型传递',
      ]}
      pitfalls={[
        '千万不要在未经分析时给所有组件盲目添加 React.memo，浅比较本身也需要消耗 CPU，对于简单组件浅比较的开销甚至大于重新渲染的开销',
      ]}
      sourceCode={`import React, { useState, memo, useMemo } from 'react';

// 子组件使用了 memo 浅比较
const UserBadge = memo(({ config, name }) => {
  console.log('UserBadge 渲染');
  return <div>{name} ({config.role})</div>;
});

export default function App() {
  const [count, setCount] = useState(0);

  // ❌ 错误做法：每次 App 渲染都会生成一个全新的对象地址！
  // const badConfig = { role: 'Admin' };

  //  正确做法：用 useMemo 锁定对象引用地址
  const safeConfig = useMemo(() => ({ role: 'Admin' }), []);

  return (
    <div>
      <button onClick={() => setCount(c => c + 1)}>父组件累加: {count}</button>
      
      {/* 传递稳定引用，子组件将完美跳过 Re-render */}
      <UserBadge name="Alice" config={safeConfig} />
    </div>
  );
}`}
    >
      <div className="space-y-4">
        {/* 控制与对比开关 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={handleParentRender}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              触发父组件 State 变更 (parentCount: {parentCount})
            </button>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              <input
                type="checkbox"
                checked={useMemoFix}
                onChange={(e) => {
                  setUseMemoFix(e.target.checked);
                  addLog(e.target.checked ? '🛡️ 开启 useMemo 固化对象内存地址' : '⚠️ 关闭 useMemo，使用内联新对象');
                }}
                className="rounded accent-indigo-600"
              />
              <span>开启 useMemo 解决 Child A 的对象引用陷阱</span>
            </label>
          </div>
        </div>

        {/* 两个子组件对比 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ChildWithObjectProp
            config={useMemoFix ? memoizedConfig : inlineConfig}
            isMemoFixed={useMemoFix}
          />
          <ChildWithPrimitiveProp
            theme={theme}
          />
        </div>

        {/* 日志监控 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="组件 Re-render 链路深度捕获" />
      </div>
    </DemoContainer>
  );
}
