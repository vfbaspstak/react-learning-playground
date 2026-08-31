import React, { useState, useRef } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { MousePointer, RefreshCw, Send } from 'lucide-react';

/**
 * 知识点 3：useState 状态、事件处理、事件传参、表单受控组件、非受控组件 useRef
 */
export default function Demo03_StateAndEvents() {
  // 1. 计数器状态（数值）
  const [count, setCount] = useState(0);

  // 2. 受控组件表单状态（React 统一接管 value 与 onChange）
  const [controlledText, setControlledText] = useState('React 受控状态');

  // 3. 非受控组件引用（直接从 DOM 节点读取值）
  const uncontrolledInputRef = useRef(null);

  // 4. 事件调试日志记录
  const [logs, setLogs] = useState([]);
  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // 事件处理函数：带参数传递
  const handleStepCount = (step, event) => {
    // 演示函数式更新 prevCount，避免闭包陷阱
    setCount((prev) => {
      const next = prev + step;
      addLog(`点击步长按钮：步长 = ${step > 0 ? '+' + step : step}, 当前总和 = ${next}`);
      return next;
    });
  };

  // 提交非受控表单
  const handleUncontrolledSubmit = (e) => {
    e.preventDefault();
    if (uncontrolledInputRef.current) {
      const val = uncontrolledInputRef.current.value;
      addLog(`读取非受控组件 DOM 节点值: "${val}"`);
    }
  };

  return (
    <DemoContainer
      number={3}
      title="useState 状态管理与受控 / 非受控表单"
      category="一、基础核心语法"
      description="State 是组件的记忆，当 State 改变时 React 会重新执行该组件函数并比对 Virtual DOM 进行界面更新。本例涵盖 useState 函数式更新、事件传参、受控组件与 useRef 非受控组件对比。"
      tags={['useState', '事件传参', '受控组件', '非受控组件', '函数式更新']}
      takeaways={[
        'useState 返回一个包含当前状态值与更新状态函数的元组：const [state, setState] = useState(init)',
        '更新依赖前一个状态时，强烈推荐使用函数式更新写法：setCount(prev => prev + 1)',
        '事件绑定为驼峰式命名（onClick、onChange 等），传参时需使用箭头函数包裹：onClick={(e) => handle(param, e)}',
        '受控组件：表单元素的 value 由 React State 驱动，通过 onChange 保持同步（推荐模式）',
        '非受控组件：表单元素值交由原生 DOM 处理，通过 useRef.current.value 在需要时一次性读取',
      ]}
      pitfalls={[
        '不能在事件属性中直接调用函数（如 onClick={handleClick()}），这会在渲染时立即执行导致死循环！',
        'setState 是异步/批处理更新的，在 setState 后立即读取 state 变量仍是旧值',
      ]}
      sourceCode={`// 1. 函数式更新与事件传参
import React, { useState, useRef } from 'react';

export default function StateDemo() {
  const [count, setCount] = useState(0);
  const [inputText, setInputText] = useState('受控绑定');
  const inputRef = useRef(null);

  // 推荐：函数式更新确保多次调用能拿到最新 prev 状态
  const incrementBy = (step) => {
    setCount(prev => prev + step);
  };

  // 读取非受控 DOM 节点
  const readUncontrolled = () => {
    alert('非受控值：' + inputRef.current.value);
  };

  return (
    <div>
      <h3>当前计数：{count}</h3>
      {/* 事件传参需使用箭头函数包裹 */}
      <button onClick={() => incrementBy(1)}>+1</button>
      <button onClick={() => incrementBy(5)}>+5</button>

      {/* 受控组件：React 状态掌控一切 */}
      <input 
        value={inputText} 
        onChange={(e) => setInputText(e.target.value)} 
      />

      {/* 非受控组件：通过 ref 获取底层原生 DOM */}
      <input ref={inputRef} defaultValue="默认初始值" />
      <button onClick={readUncontrolled}>读取</button>
    </div>
  );
}`}
    >
      <div className="space-y-6">
        {/* 区域 1：useState 与事件传参 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <span className="font-bold text-xs text-slate-700 flex items-center gap-1.5">
              <MousePointer className="w-3.5 h-3.5 text-indigo-600" />
              1. 状态变更与事件传参 (函数式更新)
            </span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold">
              count = {count}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={(e) => handleStepCount(1, e)}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition"
            >
              +1
            </button>
            <button
              onClick={(e) => handleStepCount(5, e)}
              className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-semibold transition"
            >
              +5
            </button>
            <button
              onClick={(e) => handleStepCount(-1, e)}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
            >
              -1
            </button>
            <button
              onClick={() => {
                setCount(0);
                addLog('重置计数为 0');
              }}
              className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg text-xs font-semibold transition"
            >
              <RefreshCw className="w-3 h-3" />
              重置
            </button>
          </div>
        </div>

        {/* 区域 2：受控组件 vs 非受控组件 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 受控组件 */}
          <div className="bg-white p-4 rounded-xl border border-indigo-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-indigo-900">受控组件 (Controlled)</h4>
              <span className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-medium">
                React 状态驱动
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-2">输入框由 React 的 value 和 onChange 实时双向同步：</p>
            <input
              type="text"
              value={controlledText}
              onChange={(e) => {
                setControlledText(e.target.value);
                addLog(`受控组件输入改变: "${e.target.value}"`);
              }}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="mt-2 text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 truncate">
              当前 State: <code className="font-mono text-indigo-600 font-bold">{controlledText}</code>
            </div>
          </div>

          {/* 非受控组件 */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-slate-800">非受控组件 (Uncontrolled)</h4>
              <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-medium">
                DOM 原生掌控
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-2">使用 defaultValue 初始化，通过 useRef 在提交时按需读取：</p>
            <div className="flex items-center gap-2">
              <input
                ref={uncontrolledInputRef}
                type="text"
                defaultValue="初始原生值"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
              />
              <button
                onClick={handleUncontrolledSubmit}
                className="shrink-0 flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold transition"
              >
                <Send className="w-3 h-3" />
                读取
              </button>
            </div>
            <div className="mt-2 text-[11px] text-slate-400">
              * 适合与第三方非 React DOM 插件（如富文本编辑器、上传控件）结合使用
            </div>
          </div>
        </div>

        {/* 调试日志终端 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} />
      </div>
    </DemoContainer>
  );
}
