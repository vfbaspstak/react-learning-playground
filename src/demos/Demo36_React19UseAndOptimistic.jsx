import React, { useState, useTransition, Suspense, use, useOptimistic } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Sparkles, ArrowRight, CheckCircle2, MessageSquare, Database, RefreshCw, Send, AlertCircle, Layers } from 'lucide-react';

/**
 * 知识点 36：React 19 原生 useOptimistic 与 use() API 革命
 */

// 异步发送消息的 Promise
function fakeSendMessage(message) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (message.toLowerCase().includes('fail') || message.toLowerCase().includes('error')) {
        reject(new Error('网络异常：服务器响应失败！'));
      } else {
        resolve({
          id: Date.now(),
          text: message,
          timestamp: new Date().toLocaleTimeString(),
          status: 'synced',
        });
      }
    }, 1200);
  });
}

// 缓存的 Promise 资源 (用于 React 19 原生 use(Promise))
let cachedUserPromise = null;
function getUserProfilePromise() {
  if (!cachedUserPromise) {
    cachedUserPromise = new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          username: 'Alex_Architect',
          level: 'React 19 Native Core Specialist',
          points: 9980,
          joined: '2024-05',
          reactVersion: React.version,
        });
      }, 1200);
    });
  }
  return cachedUserPromise;
}

// 使用 React 19 原生 use(Promise) API 直接在组件体内解包
function UserProfileCard({ resourcePromise }) {
  // 原生 use(Promise)：直接解包，无需 useEffect + useState
  const data = use(resourcePromise);

  return (
    <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold text-emerald-900 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          原生 React 19 use(Promise) 解析完毕
        </span>
        <span className="bg-emerald-100 text-emerald-800 font-mono text-[10px] px-2 py-0.5 rounded font-bold border border-emerald-200">
          React v{React.version} Native
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-slate-700 font-mono text-[11px] pt-1">
        <div>用户名: <strong className="text-emerald-900">{data.username}</strong></div>
        <div>能力阶梯: <strong className="text-emerald-900">{data.level}</strong></div>
        <div>贡献积分: <strong className="text-emerald-900">{data.points} pts</strong></div>
        <div>React 运行时: <strong className="text-emerald-900">v{data.reactVersion}</strong></div>
      </div>
    </div>
  );
}

// Suspense 骨架屏
function UserProfileSkeleton() {
  return (
    <div className="p-4 bg-indigo-50/60 border border-dashed border-indigo-300 rounded-xl flex items-center gap-3 animate-pulse">
      <RefreshCw className="w-4 h-4 text-indigo-600 animate-spin" />
      <span className="text-xs text-indigo-700 font-medium font-mono">
        &lt;Suspense&gt; 正在挂起等待原生 use(Promise) 解析中...
      </span>
    </div>
  );
}

export default function Demo36_React19UseAndOptimistic() {
  const [messages, setMessages] = useState([
    { id: 1, text: '你好！当前工程已运行在原生 React 19 核心之上。', timestamp: '10:00:00', status: 'synced' },
  ]);
  const [input, setInput] = useState('');
  const [isPending, startTransition] = useTransition();
  const [promiseResource, setPromiseResource] = useState(() => getUserProfilePromise());
  const [logs, setLogs] = useState([]);

  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // React 19 原生 useOptimistic Hook
  const [optimisticMessages, setOptimisticMessages] = useOptimistic(
    messages,
    (currentMessages, newMessage) => [
      ...currentMessages,
      {
        id: `temp-${Date.now()}`,
        text: newMessage,
        timestamp: new Date().toLocaleTimeString(),
        status: 'sending',
      },
    ]
  );

  // 触发包含乐观更新的 Action
  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const messageText = input.trim();
    setInput('');

    startTransition(async () => {
      // 1. 原生 useOptimistic 即时 0ms 更新
      setOptimisticMessages(messageText);
      addLog(`⚡ [原生 useOptimistic 0ms] 乐观态注入消息: "${messageText}" (状态: sending)`);

      try {
        addLog(`🌐 [Server Action 传输中] 正在向后端服务器发送: "${messageText}"...`);
        const savedMessage = await fakeSendMessage(messageText);

        // 2. 真实落库成功，更新真实 state (React 19 会自动将乐观态合流为真实态)
        setMessages((prev) => [...prev, savedMessage]);
        addLog(`✅ [Action 提交成功] 真实数据落库完成 (ID: ${savedMessage.id})，乐观态自动合并`);
      } catch (err) {
        // 3. 失败时因没有更新 setMessages，Transition 结束后 React 19 原生 useOptimistic 会自动干净回滚！
        addLog(`❌ [Action 异常触发回滚] ${err.message}！React 19 原生 useOptimistic 已自动回滚该乐观消息！`);
      }
    });
  };

  return (
    <DemoContainer
      number={36}
      title="React 19 核心 API 革命 (useOptimistic 与 use())"
      category="八、React 18 与底层机制"
      description="React 19 带来了前所未有的范式跃迁：useOptimistic 让开发者以声明式语法完成 0ms 乐观更新与异常回滚；use() API 彻底颠覆了异步数据获取，允许在渲染期直接读取 Promise 或 Context，甚至可以在 if 条件和循环中自由调用！"
      tags={['React 19', 'useOptimistic', 'use() API', 'Promise解包', 'Action架构']}
      takeaways={[
        'useOptimistic(state, updateFn)：在异步 Action 执行期间返回临时乐观状态，Action 完成或异常后自动无缝回退或替换',
        'use(Promise)：结合 Suspense 直接在组件体内解包 Promise，无需冗余的 useEffect + useState + isMounted 样板代码',
        'use(Context)：打破了 Hook 顶层调用限制（Rules of Hooks），首次允许在条件分支 if 或循环中动态读取上下文',
      ]}
      pitfalls={[
        'useOptimistic 必须包裹在 startTransition 或 <form action={...}> 异步上下文中调用，否则乐观态无法自动跟踪生命周期',
        '向 use(Promise) 传入的 Promise 必须具有稳定的引用（如缓存或由框架提供），否则每次 Re-render 都会创建新 Promise 导致无限挂起',
      ]}
      sourceCode={`import { useOptimistic, useTransition, use, Suspense } from 'react';

// 1. React 19 声明式乐观更新
function ChatBox({ messages, sendMessageAction }) {
  const [optimisticMessages, setOptimistic] = useOptimistic(
    messages,
    (state, newMsg) => [...state, { text: newMsg, sending: true }]
  );

  const formAction = async (formData) => {
    const text = formData.get('message');
    // 0ms 触发乐观更新
    setOptimistic(text);
    // 执行真实后端 Action (失败自动回滚)
    await sendMessageAction(text);
  };

  return (
    <form action={formAction}>
      {optimisticMessages.map((m, i) => (
        <p key={i} style={{ opacity: m.sending ? 0.5 : 1 }}>{m.text}</p>
      ))}
      <input name="message" />
      <button type="submit">发送</button>
    </form>
  );
}

// 2. React 19 use(Promise) 范式
function UserProfile({ userPromise }) {
  // 可以在条件语句中直接读取 Promise！
  const user = use(userPromise);
  return <div>{user.name} - {user.role}</div>;
}`}
    >
      <div className="space-y-4">
        {/* 模块 1：use() API 与 Suspense 异步解包演示 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              特性一：React 19 原生 use(Promise) 结合 &lt;Suspense&gt; 异步资源直接解包
            </span>
            <button
              onClick={() => {
                cachedUserPromise = null;
                const newPromise = getUserProfilePromise();
                setPromiseResource(newPromise);
                addLog('🔄 [重新发起] 重新创建 Promise 资源并通过原生 use(Promise) 读取');
              }}
              className="text-[11px] px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg flex items-center gap-1 transition"
            >
              <RefreshCw className="w-3 h-3" /> 重新拉取资源
            </button>
          </div>

          <Suspense fallback={<UserProfileSkeleton />}>
            <UserProfileCard resourcePromise={promiseResource} />
          </Suspense>
        </div>

        {/* 模块 2：useOptimistic 声明式乐观消息流 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-purple-600" />
              特性二：React 19 原生 useOptimistic 0ms 即时消息流 (输入 "fail" 测试自动回滚)
            </span>
            {isPending && (
              <span className="flex items-center gap-1 text-[11px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded font-mono font-medium animate-pulse">
                <RefreshCw className="w-3 h-3 animate-spin" /> Action 执行中...
              </span>
            )}
          </div>

          {/* 消息列表 */}
          <div className="h-44 overflow-y-auto p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            {optimisticMessages.map((msg) => (
              <div
                key={msg.id}
                className={`p-2.5 rounded-lg text-xs flex items-center justify-between transition-all ${
                  msg.status === 'sending'
                    ? 'bg-amber-50 border border-dashed border-amber-300 text-amber-900 opacity-80'
                    : 'bg-white border border-slate-200 text-slate-800 shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-2">
                  {msg.status === 'sending' ? (
                    <RefreshCw className="w-3.5 h-3.5 text-amber-600 animate-spin shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  )}
                  <span>{msg.text}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-400">{msg.timestamp}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-bold ${
                    msg.status === 'sending' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {msg.status === 'sending' ? '⚡ 原生乐观态' : '已确认'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* 发送输入框 */}
          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="输入消息内容（输入 'fail' 或 'error' 测试网络超时自动回滚）"
              className="flex-1 px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-500 font-sans"
            />
            <button
              type="submit"
              disabled={!input.trim() || isPending}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-xs transition flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> 发送
            </button>
          </form>
        </div>

        {/* 调试日志 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="React 19 Action 与乐观状态时序捕获" />
      </div>
    </DemoContainer>
  );
}
