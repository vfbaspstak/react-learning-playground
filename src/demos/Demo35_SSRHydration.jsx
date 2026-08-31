import React, { useState, useEffect } from 'react';
import DemoContainer from '../components/DemoContainer';
import { Server, Monitor, Droplets, AlertTriangle, CheckCircle2, ArrowRight, Sparkles, RefreshCw } from 'lucide-react';

/**
 * 知识点 35：React SSR (服务端渲染) 与 Hydration (水合) 机制
 */
export default function Demo35_SSRHydration() {
  const [activeStep, setActiveStep] = useState('overview');
  // 模拟客户端挂载完成状态
  const [isClientMounted, setIsClientMounted] = useState(false);
  const [clientTime, setClientTime] = useState('');

  useEffect(() => {
    setIsClientMounted(true);
    setClientTime(new Date().toLocaleTimeString());
  }, []);

  return (
    <DemoContainer
      number={35}
      title="React SSR (服务端渲染) 与客户端水合 (Hydration) 机制"
      category="八、React 18 与底层机制"
      description="在现代全栈框架（Next.js、Remix、SSR）中，React 服务端渲染（SSR）先在 Node.js 服务器将组件树渲染为静态 HTML 字符串并极速下发给浏览器（快速实现 FCP 与 SEO）。随后浏览器加载 JavaScript 脚本，执行「水合（Hydration）」过程——将事件监听器和响应式状态绑定到现有的 HTML DOM 结构上，使静态页面瞬间“活”起来。"
      tags={['SSR', 'Hydration', '水合机制', '服务端渲染', 'Hydration Mismatch', 'RSC']}
      takeaways={[
        '水合过程（Hydration）：React 不会重新创建 DOM，而是遍历服务端生成的真实 HTML，核对 Virtual DOM 树并将 onClick 等事件监听器装配上去',
        'Hydration Mismatch (水合不匹配)：当客户端首次渲染计算出的 JSX 与服务端输出的 HTML 不一致时，控制台会抛出严重警告，甚至引发重影或强制客户端重新渲染',
        '常见导致水合报错原因：1. 使用 Date.now() / Math.random()；2. 客户端直接读取 window / localStorage；3. 浏览器扩展注入额外 DOM',
        '标准解法：使用 isMounted 守卫（useEffect 仅在客户端执行）、或使用 suppressHydrationWarning 属性',
      ]}
      pitfalls={[
        '切勿在组件顶层函数体中直接使用 typeof window !== "undefined" 渲染不同 JSX 分支，这必然导致服务端与客户端初次渲染不匹配引发 Hydration 崩溃！必须放在 useEffect 挂载后再 setState 触发二阶段更新。',
      ]}
      sourceCode={`import { useState, useEffect } from 'react';

export default function SafeClientOnlyComponent() {
  const [hasMounted, setHasMounted] = useState(false);

  // useEffect 仅在浏览器端挂载后执行，服务端绝不运行
  useEffect(() => {
    setHasMounted(true);
  }, []);

  // 1. 服务端 & 客户端首次水合阶段：渲染统一的骨架占位
  if (!hasMounted) {
    return <span>加载中...</span>;
  }

  // 2. 客户端水合完成阶段：安全读取浏览器专属 API
  return <span>本地存储用户名: {localStorage.getItem("username")}</span>;
}`}
    >
      <div className="space-y-4">
        {/* 阶段步骤切换 */}
        <div className="flex gap-2 border-b border-slate-200 pb-2">
          {[
            { id: 'overview', label: '1. SSR 与 Hydration 执行时序流' },
            { id: 'mismatch', label: '2. 经典「水合不匹配」踩坑与安全模式' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveStep(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeStep === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 视图 1：时序图解 */}
        {activeStep === 'overview' && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h4 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-indigo-600" />
              全生命周期流转：从服务端纯静态 HTML 到可交互应用 (Hydrated)
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {/* Step 1 */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Server className="w-4 h-4 text-purple-600" />
                  阶段 1：Node.js 服务端
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  renderToString(&lt;App /&gt;) 将组件树编译为纯静态 HTML 字符串下发。
                </p>
                <div className="p-1.5 bg-white border border-slate-200 rounded font-mono text-[10px] text-slate-500">
                  首屏秒开 (FCP 极快)
                </div>
              </div>

              {/* Step 2 */}
              <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-indigo-900">
                  <Monitor className="w-4 h-4 text-indigo-600" />
                  阶段 2：浏览器下载 JS Bundle
                </div>
                <p className="text-indigo-800 text-[11px] leading-relaxed">
                  用户已经看到了页面文本，但点击按钮尚无响应（无 JS 逻辑）。
                </p>
                <div className="p-1.5 bg-white border border-indigo-200 rounded font-mono text-[10px] text-indigo-600">
                  加载脚本阶段
                </div>
              </div>

              {/* Step 3 */}
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                  <Droplets className="w-4 h-4 text-emerald-600" />
                  阶段 3：hydrateRoot() 水合激活
                </div>
                <p className="text-emerald-800 text-[11px] leading-relaxed">
                  React 遍历 DOM 并绑定事件监听器，页面正式具备完整可交互性。
                </p>
                <div className="p-1.5 bg-white border border-emerald-200 rounded font-mono text-[10px] text-emerald-700 font-bold">
                  水合完毕 (TTI 达标)
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 视图 2：避坑实战 */}
        {activeStep === 'mismatch' && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h4 className="font-bold text-xs text-slate-800">
              两种常见处理客户端独占状态 (如时间戳、localStorage、window) 的对比：
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* 错误模式 */}
              <div className="p-4 bg-rose-50/70 border border-rose-200 rounded-xl space-y-2">
                <div className="font-bold text-rose-800 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  ❌ 危险写法：直接在顶层渲染动态时间/window
                </div>
                <pre className="p-2 bg-slate-900 text-rose-300 rounded font-mono text-[11px] overflow-x-auto">
{`function BadComponent() {
  // 服务端是 UTC 时间，客户端是本地时间！
  // 导致 HTML 文本完全不一致！
  return <p>{new Date().toLocaleTimeString()}</p>;
}`}
                </pre>
                <p className="text-rose-700 text-[11px]">
                  ⚠️ 报错：<code>Text content does not match server-rendered HTML</code>
                </p>
              </div>

              {/* 正确模式 */}
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2">
                <div className="font-bold text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ✅ 安全写法：使用 isMounted 挂载守卫
                </div>
                <pre className="p-2 bg-slate-900 text-emerald-300 rounded font-mono text-[11px] overflow-x-auto">
{`function SafeComponent() {
  const [time, setTime] = useState("");
  useEffect(() => {
    setTime(new Date().toLocaleTimeString());
  }, []);
  return <p>{time || "加载时间中..."}</p>;
}`}
                </pre>
                <div className="p-2 bg-white border border-emerald-200 rounded text-[11px] text-emerald-800">
                  当前安全水合挂载后获取时间：<b>{clientTime || '等待挂载...'}</b>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DemoContainer>
  );
}
