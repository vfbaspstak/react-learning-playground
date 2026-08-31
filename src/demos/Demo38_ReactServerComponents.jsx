import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Server, Monitor, ArrowRight, Zap, ShieldCheck, Package, Cpu, RefreshCw, FileCode2 } from 'lucide-react';

/**
 * 知识点 38：React Server Components (RSC) 架构与客户端边界 ('use client')
 */

export default function Demo38_ReactServerComponents() {
  const [selectedTab, setSelectedTab] = useState('flow');
  const [clientCount, setClientCount] = useState(0);
  const [logs, setLogs] = useState([]);

  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  return (
    <DemoContainer
      number={38}
      title="React Server Components (RSC) 服务端组件架构与 'use client' 边界"
      category="八、React 18 与底层机制"
      description="React Server Components (RSC) 是 React 历史上最大的架构变革之一。它允许组件在服务端独占运行并直接安全访问数据库或文件系统，其依赖的代码包完全不打包进客户端 JS Bundle（实现 0KB Bundle 瘦身）；同时通过 'use client' 指令清晰声明交互式客户端边界。"
      tags={['RSC', 'Server Components', 'use client', '0KB Bundle', '全栈架构', 'Next.js App Router']}
      takeaways={[
        'RSC 核心优势：代码在服务端直接执行，天然可以安全调用 SQL / ORM / 文件读取，且其引用的重型 npm 包（如 markdown 解析器、date-fns）零打包体积 (0KB Bundle)',
        "'use client' 真实含义：不是表示该组件'只在浏览器端运行'，而是标记服务端环境与客户端环境的【边界入口（Boundary）】",
        '跨边界通信：Server Component 可以直接渲染 Client Component，但向 Client Component 传递的 Props 必须是可序列化数据（JSON 兼容）',
        '生命周期区别：RSC 无法使用 useState / useEffect / 浏览器 API，所有动态交互均委托给带有 "use client" 的叶子节点组件',
      ]}
      pitfalls={[
        "误区：'use client' 并不是指必须全写在文件第一行才能运行客户端逻辑，它主要用于打包工具（Webpack/Turbopack）构建客户端代码分割边界",
        '严禁在 Server Component 中向 Client Component 传递函数（如 onClick），因为函数无法跨网络被 JSON 序列化',
      ]}
      sourceCode={`// 1. 服务端组件 (Server Component，默认无需任何指令)
// 运行时独占在 Node.js 服务端，0KB 客户端打包体积
import db from '@/lib/db';
import MarkdownRenderer from 'heavy-markdown-pkg'; // 零客户端体积！
import LikeButton from './LikeButton'; // 引入客户端组件

export default async function PostPage({ params }) {
  // 直接安全查询数据库，无 API 接口样板代码
  const post = await db.posts.findUnique({ where: { id: params.id } });

  return (
    <article>
      <h1>{post.title}</h1>
      <MarkdownRenderer content={post.content} />
      {/* 嵌入具有客户端交互的边界组件 */}
      <LikeButton initialLikes={post.likes} postId={post.id} />
    </article>
  );
}

// 2. 客户端组件 (Client Component: ./LikeButton.jsx)
'use client';
import { useState } from 'react';

export default function LikeButton({ initialLikes, postId }) {
  const [likes, setLikes] = useState(initialLikes);
  return (
    <button onClick={() => setLikes(l => l + 1)}>
      👍 点赞 ({likes})
    </button>
  );
}`}
    >
      <div className="space-y-4">
        {/* RSC 全景对比卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 服务端组件 RSC */}
          <div className="bg-slate-900 text-slate-100 p-4 rounded-xl shadow-xs space-y-3 border border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-bold text-xs flex items-center gap-1.5 text-indigo-400">
                <Server className="w-4 h-4" />
                Server Component (RSC 默认)
              </span>
              <span className="text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-800 px-2 py-0.5 rounded font-mono font-bold">
                0KB Bundle
              </span>
            </div>
            <ul className="text-xs space-y-1.5 text-slate-300 font-sans">
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                可在服务端直接执行 <code className="text-indigo-300 font-mono">async/await</code> 查询数据库/内网 API
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                重型依赖（如 200KB 的 Markdown 解析器）不传输至前端
              </li>
              <li className="flex items-center gap-1.5 text-slate-400">
                <span className="text-rose-400 font-bold">✕</span> 禁止使用 useState / useEffect / onClick
              </li>
            </ul>
          </div>

          {/* 客户端组件 RCC */}
          <div className="bg-white p-4 rounded-xl border border-indigo-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="font-bold text-xs flex items-center gap-1.5 text-indigo-700">
                <Monitor className="w-4 h-4" />
                Client Component ('use client')
              </span>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded font-mono font-bold">
                交互式叶子节点
              </span>
            </div>
            <ul className="text-xs space-y-1.5 text-slate-600 font-sans">
              <li className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                拥有完整生命周期、支持所有的 Hooks (useState、useRef 等)
              </li>
              <li className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                支持所有 DOM 事件交互 (onClick、onChange、动画等)
              </li>
              <li className="flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                打包生成 JavaScript 并在客户端执行水合 Hydration
              </li>
            </ul>
          </div>
        </div>

        {/* 交互模拟：RSC 到 Client Component 数据流传递 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <FileCode2 className="w-4 h-4 text-indigo-600" />
              架构实战模拟：从服务端获取数据 ➔ 流式渲染 ➔ 激活客户端交互
            </span>
            <button
              onClick={() => {
                setClientCount((c) => c + 1);
                addLog(`⚡ ['use client' 交互] 客户端点赞计数 +1 (当前: ${clientCount + 1})，此交互完全由浏览器响应`);
              }}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" /> 模拟客户端点击点赞 (+{clientCount})
            </button>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
            <div className="flex items-center gap-2 text-indigo-900 font-bold border-b border-slate-200 pb-2">
              <Server className="w-4 h-4 text-indigo-600" />
              <span>[Server Component] 模拟已在服务端通过 SQL 查询完成的文章数据 (0KB JS 传输)</span>
            </div>
            <div className="space-y-1 font-mono text-[11px] text-slate-700">
              <p>📄 文章标题: 《深入理解 React 19 与 RSC 架构》</p>
              <p>⏱️ 服务端预生成时间戳: 2026-08-31 01:25:00 UTC</p>
              <p>📦 服务端直接解析的高亮内容: React Server Components 不会阻塞客户端下载。</p>
            </div>

            <div className="mt-3 p-3 bg-white border border-indigo-100 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-indigo-100 text-indigo-800 font-mono px-2 py-0.5 rounded font-bold">
                  'use client' 边界组件
                </span>
                <span className="text-xs text-slate-700">Client-Side LikeCounter</span>
              </div>
              <span className="text-xs font-bold text-indigo-600 font-mono">
                当前点赞数: {clientCount}
              </span>
            </div>
          </div>
        </div>

        {/* 调试日志 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="RSC 流式传输与客户端水合边界日志" />
      </div>
    </DemoContainer>
  );
}
