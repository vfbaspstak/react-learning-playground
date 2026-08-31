import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Eye, Accessibility, CheckCircle2, AlertTriangle, ShieldCheck, Focus, Keyboard } from 'lucide-react';

/**
 * 知识点 40：无障碍访问 (a11y) 与键盘焦点管理
 */

export default function Demo40_AccessibilityAndA11y() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [logs, setLogs] = useState([]);

  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  const tabs = ['概览说明', '无障碍规范 (WCAG)', '代码实现准则'];

  // 处理键盘切换 Tab 焦点
  const handleKeyDown = (e, index) => {
    if (e.key === 'ArrowRight') {
      const next = (index + 1) % tabs.length;
      setActiveTab(next);
      addLog(`⌨️ [键盘导航 a11y] 用户按下 ArrowRight，焦点自动切换至 Tab [${tabs[next]}]`);
    } else if (e.key === 'ArrowLeft') {
      const prev = (index - 1 + tabs.length) % tabs.length;
      setActiveTab(prev);
      addLog(`⌨️ [键盘导航 a11y] 用户按下 ArrowLeft，焦点自动切换至 Tab [${tabs[prev]}]`);
    }
  };

  return (
    <DemoContainer
      number={40}
      title="无障碍访问 (Accessibility / a11y) 与 WAI-ARIA 规范"
      category="七、高级架构与路由"
      description="无障碍访问（Accessibility，常简称 a11y）确保残障人士（如视障使用屏幕阅读器 Screen Reader、肢体障碍使用纯键盘）能够完整无阻碍地使用 Web 应用。React 完整支持标准的 HTML 属性与 WAI-ARIA 属性（在 JSX 中所有 aria-* 和 data-* 属性均使用小写连字符命名）。"
      tags={['a11y', 'Accessibility', 'WAI-ARIA', '屏幕阅读器', '键盘导航', '焦点管理']}
      takeaways={[
        '属性命名规则：与 camelCase 的 className 不同，所有 aria-* 和 data-* 属性在 JSX 中保持小写连字符（如 aria-label、aria-expanded）',
        '语义化 HTML 优先：尽量使用原生 <button>、<nav>、<dialog>，而非使用 <div onClick=...> 伪造按钮',
        '焦点管理 (Focus Management)：弹窗打开时应将焦点捕获在 Modal 内部（Focus Trap），关闭后恢复原有焦点',
        '动态内容播报 (aria-live)：使用 aria-live="polite" 或 "assertive" 让屏幕阅读器能够自动播报异步拉取的新内容',
      ]}
      pitfalls={[
        '严禁在可交互元素上省略键盘事件支持（例如给 <div> 绑定 onClick 却不提供 tabIndex="0" 和 onKeyDown 处理）',
        '严禁使用 outline: none 彻底移除默认焦点轮廓线而没有提供自定义的高对比度 :focus-visible 样式',
      ]}
      sourceCode={`import { useRef, useEffect } from 'react';

// 标准 WAI-ARIA 无障碍可折叠卡片组件
export function AccessibleAccordion({ title, isOpen, onToggle, children }) {
  const contentId = 'accordion-content-1';

  return (
    <div className="border rounded-xl">
      <h3>
        <button
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={onToggle}
          className="w-full flex justify-between p-4 focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <span>{title}</span>
          <span aria-hidden="true">{isOpen ? '▲' : '▼'}</span>
        </button>
      </h3>

      <div
        id={contentId}
        role="region"
        aria-label={title}
        hidden={!isOpen}
        className="p-4 bg-slate-50 border-t"
      >
        {children}
      </div>
    </div>
  );
}`}
    >
      <div className="space-y-4">
        {/* ARIA Tabs 键盘无障碍演示 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Keyboard className="w-4 h-4 text-indigo-600" />
              1. 遵循 WAI-ARIA 规范的 Accessible Tabs (支持 ← → 方向键切换)
            </span>
            <span className="text-[10px] bg-indigo-50 text-indigo-700 font-mono px-2 py-0.5 rounded font-bold border border-indigo-200">
              role="tablist"
            </span>
          </div>

          {/* Tab 导航头 */}
          <div role="tablist" aria-label="核心无障碍说明选项卡" className="flex border-b border-slate-200 gap-1">
            {tabs.map((tab, idx) => (
              <button
                key={tab}
                role="tab"
                id={`tab-${idx}`}
                aria-selected={activeTab === idx}
                aria-controls={`tabpanel-${idx}`}
                tabIndex={activeTab === idx ? 0 : -1}
                onClick={() => {
                  setActiveTab(idx);
                  addLog(`🖱️ [点击切换] 激活选项卡: ${tab}`);
                }}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                  activeTab === idx
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab 面板内容 */}
          <div
            role="tabpanel"
            id={`tabpanel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
            tabIndex={0}
            className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-2 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            {activeTab === 0 && (
              <div className="space-y-1">
                <p className="font-bold text-slate-800">为什么要重视 a11y？</p>
                <p className="text-slate-600 leading-relaxed">
                  全球有超过 15% 的人口存在不同程度的视力、听力或肢体障碍。编写符合 a11y 规范的代码不仅关乎合规（WCAG 2.1 AA），更能大幅提升普通用户的键盘效率（如快捷键与 Tab 导航）。
                </p>
              </div>
            )}
            {activeTab === 1 && (
              <div className="space-y-1">
                <p className="font-bold text-slate-800">WCAG 核心原则 (POUR 准则)：</p>
                <ul className="list-disc list-inside text-slate-600 space-y-1">
                  <li><strong>可感知性 (Perceivable)：</strong>提供文本替代（alt、aria-label）与足够的色彩对比度（≥ 4.5:1）。</li>
                  <li><strong>可操作性 (Operable)：</strong>所有功能均可通过键盘无障碍操作，不产生键盘焦点陷阱。</li>
                  <li><strong>可理解性 (Understandable)：</strong>界面行为可预期，表单错误提供清晰的提示。</li>
                </ul>
              </div>
            )}
            {activeTab === 2 && (
              <div className="space-y-1">
                <p className="font-bold text-slate-800">React 代码实战指南：</p>
                <p className="text-slate-600 leading-relaxed font-mono text-[11px]">
                  1. 使用原生语义标签替代 div（header, main, nav, section）<br />
                  2. 图标使用 aria-hidden="true" 隐藏，对纯图标按钮添加 aria-label="搜索"<br />
                  3. 异步状态使用 aria-busy="true" 与 aria-live="polite" 自动播报
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 调试日志 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="无障碍屏幕阅读器与键盘事件捕获" />
      </div>
    </DemoContainer>
  );
}
