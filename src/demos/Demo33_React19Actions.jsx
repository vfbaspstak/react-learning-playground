import React, { useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Send, Sparkles, CheckCircle2, AlertCircle, Loader2, ArrowRight, Zap } from 'lucide-react';

/**
 * React 19 原生 Action 函数（异步提交，支持返回值与错误抛出）
 */
async function updateUsernameAction(previousState, formData) {
  const newName = formData.get('username');

  // 模拟网络延迟 800ms
  await new Promise((resolve) => setTimeout(resolve, 800));

  if (!newName || newName.trim().length < 3) {
    return {
      error: '用户名长度不得少于 3 个字符！',
      name: previousState.name,
      success: false,
    };
  }

  if (newName.toLowerCase() === 'admin') {
    return {
      error: '保留用户名 "admin" 不允许使用！',
      name: previousState.name,
      success: false,
    };
  }

  return {
    error: null,
    name: newName,
    success: true,
  };
}

// 子组件通过 React 19 原生 useFormStatus() 直接读取父级表单状态
function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
        pending
          ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
      }`}
    >
      {pending ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          useFormStatus 读取中: pending...
        </>
      ) : (
        <>
          <Send className="w-3.5 h-3.5" />
          提交修改 (原生 &lt;form action&gt;)
        </>
      )}
    </button>
  );
}

/**
 * 知识点 33：React 19 原生 Actions 与 useActionState / useFormStatus
 */
export default function Demo33_React19Actions() {
  const [logs, setLogs] = useState([]);

  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // 直接使用 React 19 原生内置的 useActionState Hook
  const [state, formAction, isPending] = useActionState(async (prevState, formData) => {
    const val = formData.get('username');
    addLog(`🚀 [原生 Action 触发] 开始执行 Action 处理用户提交: "${val}"`);
    const res = await updateUsernameAction(prevState, formData);
    if (res.success) {
      addLog(`✅ [原生 Action 成功] 用户名更新成功为: "${res.name}"`);
    } else {
      addLog(`⚠️ [原生 Action 拦截] 校验失败: ${res.error}`);
    }
    return res;
  }, {
    name: 'Alex Chen',
    error: null,
    success: false,
  });

  return (
    <DemoContainer
      number={33}
      title="React 19 核心新特性 (Actions, useActionState 与 Form 革命)"
      category="八、React 18/19 与底层机制"
      description="当前工程基于 React 19 核心驱动。通过 React 19 原生 <form action={fn}>、useActionState 与 react-dom 的 useFormStatus，开发者无需再手动书写 useState(loading)、try...catch、preventDefault() 等繁琐样板代码。React 会自动管理提交中的 isPending 状态、并发调度、错误捕获与表单重置。"
      tags={['React 19 原生', 'Actions', 'useActionState', 'useFormStatus', '表单革命']}
      takeaways={[
        '原生 Action 定义：接收 (prevState, formData) 并返回新状态的异步函数，默认运行在 React Transition 中',
        '原生 useActionState：[state, formAction, isPending] = useActionState(updateFn, initialState)',
        '无需手动维护 Loading：isPending 会在异步函数执行期间自动保持为 true，结束后自动归位',
        '原生 useFormStatus：在任意表单子组件中直接读取父级 <form> 的 pending、data、method 状态，零 Props 透传',
      ]}
      pitfalls={[
        'Actions 必须配合 Transition 使用，如果异步过程中发生未捕获的严重异常，React 19 会将其抛给最近的 ErrorBoundary 统一兜底',
      ]}
      sourceCode={`// React 19 原生写法 (当前工程直接原生执行)
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

// 1. 纯净的异步 Action 函数
async function updateNameAction(prevState, formData) {
  const name = formData.get("name");
  const res = await api.updateName(name);
  return res;
}

// 2. 子组件直接读取表单 pending 状态
function SubmitBtn() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? 'Saving...' : 'Save'}</button>;
}

export default function UserProfile() {
  // 3. React 19 原生 useActionState
  const [state, formAction, isPending] = useActionState(updateNameAction, { name: "Guest" });

  return (
    <form action={formAction}>
      <input name="name" defaultValue={state.name} />
      <SubmitBtn />
      {state.error && <p style={{ color: "red" }}>{state.error}</p>}
    </form>
  );
}`}
    >
      <div className="space-y-4">
        {/* 当前账户状态 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span className="text-xs text-slate-700 font-medium">当前已生效用户名：</span>
            <span className="text-xs font-bold font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
              {state.name}
            </span>
          </div>

          {state.success && (
            <span className="text-xs text-emerald-600 flex items-center gap-1 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> 保存成功
            </span>
          )}
        </div>

        {/* 原生 React 19 Action 表单 */}
        <form
          action={formAction}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4"
        >
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              输入新用户名 (试着输入 "ab" 触发长度校验，或 "admin" 触发权限拦截)：
            </label>
            <input
              type="text"
              name="username"
              defaultValue={state.name}
              placeholder="请输入新用户名"
              className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
            />
          </div>

          {/* 错误提示 */}
          {state.error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Action 校验返回错误：{state.error}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="text-[11px] text-slate-400">
              原生 React 19 &lt;form action=&#123;formAction&#125;&gt; 自动调度
            </span>

            <SubmitButton />
          </div>
        </form>

        {/* 调试日志 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="React 19 原生 Action 生命周期日志捕获" />
      </div>
    </DemoContainer>
  );
}
