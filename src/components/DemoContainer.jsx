import React, { useState } from 'react';
import { Copy, Check, Code, FileText, Lightbulb, AlertTriangle, Play, Sparkles } from 'lucide-react';

/**
 * 统一的 Demo 容器组件
 * 提供「交互演示 Demo」、「源码展示」、「知识精讲与避坑指南」三个标签页切换
 */
export default function DemoContainer({
  title,
  number,
  category,
  description,
  tags = [],
  pitfalls = [],
  takeaways = [],
  sourceCode = '',
  children,
}) {
  const [activeTab, setActiveTab] = useState('demo'); // 'demo' | 'code' | 'guide'
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(sourceCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-8 transition-all hover:shadow-md">
      {/* 头部标题与元信息 */}
      <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-sm shadow-sm">
              {number < 10 ? `0${number}` : number}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {category}
                </span>
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-1">{title}</h2>
            </div>
          </div>

          {/* 标签切换按钮组 */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveTab('demo')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'demo'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              运行效果
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'code'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              示例源码
            </button>
            <button
              onClick={() => setActiveTab('guide')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'guide'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              要点与避坑
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">{description}</p>
      </div>

      {/* 主体内容区域 */}
      <div className="p-6">
        {activeTab === 'demo' && (
          <div className="space-y-4">
            <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-5 shadow-inner">
              {children}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                上方为实时运行的 React 组件，可直接进行点击输入等交互。
              </span>
              <button
                onClick={() => setActiveTab('code')}
                className="text-indigo-600 hover:underline font-medium"
              >
                查看对应源码 →
              </button>
            </div>
          </div>
        )}

        {activeTab === 'code' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between bg-slate-900 text-slate-300 px-4 py-2.5 rounded-t-xl text-xs font-mono">
              <span>JavaScript (JSX) Component</span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? '已复制' : '复制代码'}</span>
              </button>
            </div>
            <pre className="bg-slate-950 text-slate-100 p-5 rounded-b-xl text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed border border-slate-800 shadow-inner">
              <code>{sourceCode.trim()}</code>
            </pre>
          </div>
        )}

        {activeTab === 'guide' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* 核心要点 */}
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-5">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm mb-3">
                <FileText className="w-4 h-4" />
                <span>核心知识掌握点</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-emerald-900">
                {takeaways.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0"></span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 避坑指南 */}
            <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-5">
              <div className="flex items-center gap-2 text-amber-800 font-bold text-sm mb-3">
                <AlertTriangle className="w-4 h-4" />
                <span>常见陷阱与避坑指南</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-amber-900">
                {pitfalls.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0"></span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
