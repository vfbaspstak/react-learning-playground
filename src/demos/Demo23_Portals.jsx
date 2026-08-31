import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import DemoContainer from '../components/DemoContainer';
import { Sparkles, X, Layers, AlertCircle, Info } from 'lucide-react';

/**
 * 1. 使用 createPortal 渲染全局模态弹窗
 */
function GlobalPortalModal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  // 使用 createPortal 将 JSX 直接挂载到 document.body 顶层
  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full overflow-hidden animate-in zoom-in-95">
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xs">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>{title}</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 text-xs text-slate-600 space-y-3 leading-relaxed">
          {children}
        </div>

        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition"
          >
            明白，关闭弹窗
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * 主演示组件
 */
export default function Demo23_Portals() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <DemoContainer
      number={23}
      title="ReactDOM.createPortal 突破 DOM 层级传送门"
      category="七、高级架构与路由"
      description="在常规 React 组件树中，子组件的 DOM 节点必然渲染在其父组件的 DOM 节点内部。当父容器设置了 overflow: hidden、z-index 限制或 transform 时，内部弹窗 (Modal) 或气泡 (Tooltip) 极易被截断裁剪。createPortal 能够将子节点传送并挂载到 DOM 树的任意位置（如 document.body），同时仍完整保留 React 事件冒泡链。"
      tags={['createPortal', '全局弹窗', 'DOM 传送门', 'Tooltip', 'overflow截断解法']}
      takeaways={[
        '语法：createPortal(children, domNode)，将 JSX 渲染进指定的 domNode 原生容器中',
        '解决样式遮挡：彻底摆脱父级 overflow: hidden / clip-path 和 z-index 堆叠上下文的限制',
        '事件冒泡特性：即使 Portal 物理 DOM 节点渲染在 body 上，其内部触发的点击事件仍然会按照 React 虚拟组件树结构正常向父组件冒泡！',
      ]}
      pitfalls={[
        'Portal 传送门需要确保目标 DOM 容器（如 document.body）在挂载前已经存在',
      ]}
      sourceCode={`import React, { useState } from 'react';
import { createPortal } from 'react-dom';

function GlobalModal({ isOpen, onClose, children }) {
  if (!isOpen) return null;

  // 将弹窗节点直接传送挂载至 document.body
  return createPortal(
    <div className="fixed-modal-overlay">
      <div className="modal-content">
        {children}
        <button onClick={onClose}>关闭</button>
      </div>
    </div>,
    document.body
  );
}

export default function App() {
  const [open, setOpen] = useState(false);

  return (
    // 即使父容器设置了强制截断 overflow: hidden，Portal 弹窗也不会被切掉
    <div style={{ overflow: 'hidden', height: 100, border: '1px solid red' }}>
      <button onClick={() => setOpen(true)}>打开 Portal 弹窗</button>
      <GlobalModal isOpen={open} onClose={() => setOpen(false)}>
        <h3>这是一个挂载在 document.body 的顶级全局弹窗！</h3>
      </GlobalModal>
    </div>
  );
}`}
    >
      <div className="space-y-4">
        {/* 演示：受限的 overflow: hidden 容器 */}
        <div className="p-4 bg-rose-50 border-2 border-dashed border-rose-300 rounded-xl space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>⚠️ 模拟严格受限容器 (设置了 style: overflow: hidden, max-height: 110px)</span>
          </div>
          <p className="text-xs text-rose-700">
            如果是普通绝对定位（absolute/fixed）弹窗，常会被此类父级样式直接截断破坏：
          </p>

          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            通过 createPortal 传送并打开全局 Modal
          </button>
        </div>

        {/* 传送门组件 */}
        <GlobalPortalModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="ReactDOM.createPortal 传送门弹窗"
        >
          <p className="font-semibold text-slate-800">
            ✨ 审查元素观察 DOM 树结构：
          </p>
          <p>
            此弹窗的实际真实 HTML 节点直接附着在 <code className="bg-slate-100 text-indigo-600 font-mono px-1 rounded">&lt;body&gt;</code> 最底端，完全摆脱了局部卡片的样式束缚！
          </p>
          <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-900 border border-indigo-100 text-[11px]">
            💡 尽管渲染在 body，但在该弹窗内部触发的任何事件，依然会遵循 React 虚拟组件树规则正常向外冒泡！
          </div>
        </GlobalPortalModal>
      </div>
    </DemoContainer>
  );
}
