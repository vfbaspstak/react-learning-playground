import React, { useState, useTransition, useDeferredValue, useId } from 'react';
import DemoContainer from '../components/DemoContainer';
import { Gauge, Sparkles, Fingerprint, Layers, Loader2 } from 'lucide-react';

/**
 * 模拟高渲染负荷的千项数据列表
 */
const mockDataset = Array.from({ length: 5000 }, (_, i) => `React 18 并发特性优化 item #${i + 1} - 高频过滤数据项`);

/**
 * 知识点 22：React 18 并发特性：useTransition 降低渲染优先级、useDeferredValue 延迟值更新、useId 生成唯一安全 ID
 */
export default function Demo22_React18Concurrency() {
  // 1. useId 生成唯一无冲突 DOM ID（适用于表单 label htmlFor）
  const usernameId = useId();
  const passwordId = useId();

  // 2. useTransition 演示：紧急更新（输入框）vs 非紧急更新（高负载列表渲染）
  const [inputVal, setInputVal] = useState('');
  const [transitionList, setTransitionList] = useState(mockDataset.slice(0, 100));
  const [isPending, startTransition] = useTransition();

  // 3. useDeferredValue 演示：延迟接收高频变动的值
  const deferredQuery = useDeferredValue(inputVal);

  const handleSearchChange = (e) => {
    const text = e.target.value;
    // 紧急更新：立即刷新输入框，绝不掉帧卡顿
    setInputVal(text);

    // 非紧急过渡更新：将耗时的大列表过滤标记为可中断的低优先级任务
    startTransition(() => {
      const filtered = mockDataset.filter((item) => item.toLowerCase().includes(text.toLowerCase()));
      setTransitionList(filtered.slice(0, 100));
    });
  };

  return (
    <DemoContainer
      number={22}
      title="React 18 并发特性 (useTransition / useDeferredValue / useId)"
      category="八、React 18 与底层机制"
      description="React 18 引入了全新的并发渲染架构（Concurrent Mode）。它允许将状态更新分为「紧急更新 (Urgent Update)」与「过渡/非紧急更新 (Transition Update)」，在面对耗时大计算或庞大 DOM 列表渲染时，能够随时中断低优先级渲染，优先响应用户的打字、点击等交互。"
      tags={['useTransition', 'useDeferredValue', 'useId', '并发模式', '优先级调度']}
      takeaways={[
        'useTransition()：返回 [isPending, startTransition]，被 startTransition 包裹的状态更新会被标记为低优先级可中断渲染',
        'useDeferredValue(value)：接收一个值并返回该值的延迟副本，在主线程繁忙时会先使用旧值渲染，待空闲时才同步新值',
        'useId()：生成在整个组件树与服务端渲染 (SSR) 中完全唯一且稳定的无碰撞 ID 字符串',
      ]}
      pitfalls={[
        '不要将控制受控输入框自身的 value 状态放入 startTransition，输入框的 onChange 必须是高优先级的即时更新',
      ]}
      sourceCode={`import React, { useState, useTransition, useDeferredValue, useId } from 'react';

export default function ConcurrencyDemo() {
  // 1. useId 生成稳定无碰撞 ID
  const inputId = useId();

  const [text, setText] = useState('');
  const [list, setList] = useState([]);
  
  // 2. useTransition 降低重任务优先级
  const [isPending, startTransition] = useTransition();

  // 3. useDeferredValue 延迟值
  const deferredText = useDeferredValue(text);

  const handleChange = (e) => {
    // 紧急更新：输入框立即回显
    setText(e.target.value);

    // 非紧急更新：5000条数据过滤允许被中断
    startTransition(() => {
      setList(heavyFilter(e.target.value));
    });
  };

  return (
    <div>
      <label htmlFor={inputId}>搜索：</label>
      <input id={inputId} value={text} onChange={handleChange} />
      {isPending && <span>后台渲染中...</span>}
    </div>
  );
}`}
    >
      <div className="space-y-6">
        {/* 特性 1: useId 唯一标识符 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800 pb-2 border-b border-slate-100">
            <Fingerprint className="w-4 h-4 text-indigo-600" />
            <span>1. useId() 生成唯一安全 HTML 可访问性 ID</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label htmlFor={usernameId} className="block text-slate-600 mb-1">
                用户名 (ID: <code className="text-indigo-600 font-mono font-bold">{usernameId}</code>)：
              </label>
              <input
                id={usernameId}
                type="text"
                placeholder="点击 label 将直接聚焦"
                className="w-full px-2.5 py-1 rounded border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label htmlFor={passwordId} className="block text-slate-600 mb-1">
                安全密钥 (ID: <code className="text-indigo-600 font-mono font-bold">{passwordId}</code>)：
              </label>
              <input
                id={passwordId}
                type="password"
                placeholder="唯一绑定无重复风险"
                className="w-full px-2.5 py-1 rounded border border-slate-300 bg-white"
              />
            </div>
          </div>
        </div>

        {/* 特性 2 & 3: useTransition 与 useDeferredValue */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
              <Gauge className="w-4 h-4 text-indigo-600" />
              <span>2. useTransition 优先级调度 & useDeferredValue 延迟值</span>
            </div>
            {isPending && (
              <span className="flex items-center gap-1 text-[11px] text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200 animate-pulse">
                <Loader2 className="w-3 h-3 animate-spin" />
                后台低优先级任务并发调度中...
              </span>
            )}
          </div>

          <div className="space-y-2">
            <input
              type="text"
              placeholder="尝试快速持续输入数字 (例如: 100, 200, 888)..."
              value={inputVal}
              onChange={handleSearchChange}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>输入即时状态: <code className="text-slate-800 font-bold">{inputVal || '(空)'}</code></span>
              <span>useDeferredValue 延迟值: <code className="text-indigo-600 font-bold">{deferredQuery || '(空)'}</code></span>
            </div>
          </div>

          {/* 渲染搜索结果列表 */}
          <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200 max-h-36 overflow-y-auto space-y-1 text-xs">
            {transitionList.length === 0 ? (
              <p className="text-slate-400 italic text-center py-2">未匹配到相关结果</p>
            ) : (
              transitionList.map((item, idx) => (
                <div key={idx} className="p-1.5 bg-white rounded border border-slate-100 font-mono text-slate-700">
                  {item}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DemoContainer>
  );
}
