import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Layers, MousePointerClick, ShieldBan, ExternalLink } from 'lucide-react';

/**
 * 知识点 17：合成事件、事件冒泡阻止
 */
export default function Demo17_SyntheticEvents() {
  const [logs, setLogs] = useState([]);
  const [preventLink, setPreventLink] = useState(true);

  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // 外层父容器点击
  const handleOuterClick = () => {
    addLog(`🟦 [外层 GrandParent] 捕获冒泡事件: handleOuterClick`);
  };

  // 中层容器点击
  const handleMiddleClick = () => {
    addLog(`🟨 [中层 Parent] 捕获冒泡事件: handleMiddleClick`);
  };

  // 内部子按钮 1：正常冒泡
  const handleBubbleButton = (e) => {
    addLog(`🔴 [内层 Button 1] 触发点击，允许事件继续向上冒泡 (SyntheticEvent: ${e.type})`);
  };

  // 内部子按钮 2：阻止冒泡 e.stopPropagation()
  const handleStopBubbleButton = (e) => {
    e.stopPropagation();
    addLog(`🛑 [内层 Button 2] 触发点击，并执行 e.stopPropagation()！冒泡已拦截中断。`);
  };

  // 阻止默认行为 e.preventDefault()
  const handleLinkClick = (e) => {
    if (preventLink) {
      e.preventDefault();
      addLog(`🚫 [超链接点击] 执行 e.preventDefault()，阻止默认页面跳转行为！`);
    } else {
      addLog(`🌐 [超链接点击] 未阻止默认行为，将跳转外链`);
    }
  };

  return (
    <DemoContainer
      number={17}
      title="React 合成事件系统与冒泡阻止机制"
      category="三、事件与表单交互"
      description="React 实现了一套跨浏览器的 SyntheticEvent（合成事件）包装器。在 React 17+ 中，所有事件委托监听器统一绑定在应用的 root 根 DOM 节点上，兼顾极致性能与抹平浏览器 API 差异。"
      tags={['合成事件', 'SyntheticEvent', '事件委托', 'stopPropagation', 'preventDefault']}
      takeaways={[
        'React 事件采用驼峰命名（onClick、onMouseEnter、onSubmit 等）',
        'e.stopPropagation()：立即停止事件向上层父级 DOM 节点冒泡传递',
        'e.preventDefault()：阻止浏览器的默认行为（如表单 submit 刷新页面、a 标签跳转）',
        '合成事件中的 e.nativeEvent 可以获取底层的原生浏览器原生事件对象',
      ]}
      pitfalls={[
        '不能在事件中通过 return false 来阻止默认行为（原生 HTML 可以，但 React 中必须显式调用 e.preventDefault()）',
      ]}
      sourceCode={`import React from 'react';

export default function EventDemo() {
  const handleParent = () => console.log('父级捕获事件');

  const handleChild = (e) => {
    // 阻止事件继续向父级冒泡
    e.stopPropagation();
    console.log('子级点击并阻止冒泡');
  };

  const handleLink = (e) => {
    // 阻止 a 标签默认跳转网页
    e.preventDefault();
    console.log('跳转被阻止');
  };

  return (
    <div onClick={handleParent}>
      <button onClick={handleChild}>子按钮 (阻止冒泡)</button>
      <a href="https://react.dev" onClick={handleLink}>测试链接</a>
    </div>
  );
}`}
    >
      <div className="space-y-4">
        {/* 三层嵌套盒子演示冒泡与拦截 */}
        <div
          onClick={handleOuterClick}
          className="p-5 bg-indigo-50 border-2 border-indigo-200 rounded-2xl cursor-pointer space-y-3"
        >
          <div className="flex items-center justify-between text-xs font-bold text-indigo-900">
            <span>🟦 外层容器 (Outer Container) - 点击任何内部空白都会冒泡至此</span>
            <span className="text-[10px] bg-indigo-200/70 px-2 py-0.5 rounded">e.currentTarget</span>
          </div>

          <div
            onClick={handleMiddleClick}
            className="p-4 bg-amber-50 border-2 border-amber-200 rounded-xl space-y-3 cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-bold text-amber-900">
              <span>🟨 中层容器 (Middle Box)</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* 允许冒泡按钮 */}
              <button
                onClick={handleBubbleButton}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition"
              >
                按钮 1：正常触发 (向外连续冒泡 2 层)
              </button>

              {/* 拦截冒泡按钮 */}
              <button
                onClick={handleStopBubbleButton}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold shadow-xs transition flex items-center gap-1"
              >
                <ShieldBan className="w-3.5 h-3.5" />
                按钮 2：执行 e.stopPropagation() (拦截冒泡)
              </button>
            </div>
          </div>
        </div>

        {/* 演示 preventDefault */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a
              href="https://react.dev"
              target="_blank"
              rel="noreferrer"
              onClick={handleLinkClick}
              className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100"
            >
              <span>访问 React 官方文档</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={preventLink}
                onChange={(e) => setPreventLink(e.target.checked)}
                className="rounded accent-indigo-600"
              />
              <span>开启 e.preventDefault() 拦截跳转</span>
            </label>
          </div>
        </div>

        {/* 调试日志终端 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="事件冒泡捕获链路追踪" />
      </div>
    </DemoContainer>
  );
}
