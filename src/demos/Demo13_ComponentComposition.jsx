import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import { Layers, HelpCircle, ShieldAlert, Sparkles, Check } from 'lucide-react';

/**
 * 组合组件 1：全能弹窗 Dialog（具名插槽与默认 children）
 */
function ModalDialog({ isOpen, onClose, headerSlot, footerSlot, children }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
        {/* 头部具名插槽 */}
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div className="font-bold text-sm text-slate-800">{headerSlot || '系统提示'}</div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-sm">
            ✕
          </button>
        </div>

        {/* 主体默认 children 插槽 */}
        <div className="p-5 text-xs text-slate-600 leading-relaxed">{children}</div>

        {/* 底部具名插槽 */}
        {footerSlot && (
          <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
            {footerSlot}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * 组合组件 2：通用 Card 与特定组合特化组件
 */
function FancyCard({ title, icon, color = 'border-indigo-200 bg-indigo-50/20', children }) {
  return (
    <div className={`p-4 rounded-xl border ${color} shadow-xs space-y-2`}>
      <div className="flex items-center gap-2 font-bold text-xs text-slate-800 pb-2 border-b border-slate-200/60">
        {icon}
        <span>{title}</span>
      </div>
      <div className="text-xs text-slate-600">{children}</div>
    </div>
  );
}

/**
 * 主演示组件
 */
export default function Demo13_ComponentComposition() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <DemoContainer
      number={13}
      title="组件组合与插槽设计 (组合优于继承)"
      category="二、渲染与控制流"
      description="React 官方强烈推崇「组合优于继承 (Composition vs Inheritance)」设计哲学。通过 props.children 作为默认插槽，以及传递 JSX 属性作为具名插槽（Header / Footer），无需复杂的 OOP 继承就能打造高度可重用、易扩展的 UI 组件。"
      tags={['组件组合', '插槽', 'props.children', '具名插槽', '组合优于继承']}
      takeaways={[
        '默认插槽：通过 props.children 渲染包含在组件标签内部的任意子元素或结构',
        '具名插槽：通过自定义 Props（如 leftSlot, headerSlot, actions）传递 JSX 节点',
        '组件特化：通用组件（如 Dialog）通过不同的组合 props，特化为 ConfirmationDialog、WelcomeDialog 等',
      ]}
      pitfalls={[
        'React 没有继承（class extends）UI 组件的推荐用法，千万不要尝试继承组件类来复用 UI 或逻辑',
      ]}
      sourceCode={`// 1. 采用组合模式的通用 Dialog 弹窗
function Dialog({ titleSlot, footerSlot, children }) {
  return (
    <div className="dialog-backdrop">
      <div className="dialog-box">
        {/* 具名插槽：标题 */}
        <div className="dialog-header">{titleSlot}</div>

        {/* 默认插槽：内容主体 */}
        <div className="dialog-body">{children}</div>

        {/* 具名插槽：操作按钮组 */}
        <div className="dialog-footer">{footerSlot}</div>
      </div>
    </div>
  );
}

// 2. 外部使用：自由装配不同插槽
export default function App() {
  return (
    <Dialog
      titleSlot={<h3>⚠️ 危险操作警告</h3>}
      footerSlot={<button>确认删除</button>}
    >
      <p>此操作将永久抹除数据，是否继续？</p>
    </Dialog>
  );
}`}
    >
      <div className="space-y-4">
        {/* 示例：不同卡片的组合特化 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FancyCard
            title="通知公告卡片 (组合形式 1)"
            icon={<Sparkles className="w-4 h-4 text-amber-500" />}
            color="border-amber-200 bg-amber-50/30"
          >
            <p>通过向通用 FancyCard 传入纯文本与警告高亮：</p>
            <div className="mt-2 p-2 bg-white rounded border border-amber-100 font-medium text-amber-900">
              ⚡ React 19 正式版已发布全面特性！
            </div>
          </FancyCard>

          <FancyCard
            title="操作面板卡片 (组合形式 2)"
            icon={<ShieldAlert className="w-4 h-4 text-indigo-600" />}
            color="border-indigo-200 bg-indigo-50/30"
          >
            <p>通过向插槽注入按钮组与交互逻辑：</p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="mt-2 w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition"
            >
              打开组合式全能弹窗 Dialog
            </button>
          </FancyCard>
        </div>

        {/* 组合弹窗 */}
        <ModalDialog
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          headerSlot={
            <div className="flex items-center gap-2 text-indigo-700">
              <Sparkles className="w-4 h-4" />
              <span>复合插槽弹窗 (Modal Slots)</span>
            </div>
          }
          footerSlot={
            <>
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg transition"
              >
                取消
              </button>
              <button
                onClick={() => {
                  alert('组合模式执行完毕！');
                  setIsModalOpen(false);
                }}
                className="flex items-center gap-1 px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition"
              >
                <Check className="w-3 h-3" />
                确认并提交
              </button>
            </>
          }
        >
          <div className="space-y-2">
            <p className="font-semibold text-slate-800">
              这是作为 props.children 传递进来的自定义结构：
            </p>
            <ul className="list-disc pl-4 space-y-1 text-slate-600">
              <li>Header 区域使用了 headerSlot 具名插槽</li>
              <li>Footer 区域使用了 footerSlot 具名插槽</li>
              <li>此内容区域完全由组件外部动态决定！</li>
            </ul>
          </div>
        </ModalDialog>
      </div>
    </DemoContainer>
  );
}
