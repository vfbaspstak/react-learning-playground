import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import { GitBranch, Layers, Cpu, ArrowRight, ArrowDown, Sparkles, RefreshCw, CheckCircle2 } from 'lucide-react';

/**
 * 知识点 28：Fiber 架构、双缓存与 Diff 算法机制深度图解
 */
export default function Demo28_FiberArchitecture() {
  const [currentStep, setCurrentStep] = useState('reconciliation');
  const [activeTab, setActiveTab] = useState('fiber-tree');

  return (
    <DemoContainer
      number={28}
      title="React Fiber 架构、双缓存与 Diff 算法深度剖析"
      category="八、React 18 与底层机制"
      description="React 16 重构引入了 Fiber 架构，彻底解决了旧版 Stack Reconciler 递归不可中断导致的卡顿问题。Fiber 把渲染工作单元拆分为链表结构节点，支持时间分片（Time Slicing）与按优先级随时暂停、恢复或中断任务。通过双缓存（Double Buffering）技术实现帧级平滑切换。"
      tags={['Fiber', '双缓存', 'Reconciliation', 'Diff算法', '时间分片', '工作单元']}
      takeaways={[
        'Fiber 节点结构：每个组件对应一个 Fiber 节点，通过 child（第一个子节点）、sibling（下一个兄弟节点）、return（父级回溯引用）构成单向链表树',
        '双缓存机制（Double Buffering）：内存中同时存在 current 树（当前屏幕上显示的真实 DOM 映射）与 workInProgress 树（正在后台进行 Diff 和调和构建的树），完成后仅需切换指针（root.current = workInProgress）即可瞬间上屏',
        'Diff 算法三大约束优化：1. 只做同层级比较 (O(n))；2. 跨类型组件直接销毁重建；3. 依靠唯一 key 识别节点的插入、删除与位置移动',
      ]}
      pitfalls={[
        '列表 key 绝对不能使用 Math.random()，这会导致每次渲染生成的 key 都不一致，使 React 无法复用 Fiber 节点与 DOM，造成灾难级的全量销毁重建与输入焦点丢失！',
      ]}
      sourceCode={`// 伪代码：Fiber 节点核心数据结构定义
class FiberNode {
  constructor(tag, pendingProps, key) {
    this.tag = tag;             // 组件类型 (FunctionComponent, HostComponent 等)
    this.key = key;             // 唯一 key 标识
    this.elementType = null;    // 原始 JSX 元素类型
    this.stateNode = null;      // 对应的真实 DOM 实例或类实例

    // === 构成 Fiber 链表树的关键指针 ===
    this.return = null;         // 指向父级 Fiber 节点
    this.child = null;          // 指向第一个子级 Fiber 节点
    this.sibling = null;        // 指向右侧兄弟 Fiber 节点
    this.index = 0;

    // === 状态与副作用 ===
    this.memoizedState = null;  // Hooks 链表状态
    this.flags = 0;             // 副作用标记 (Placement插入, Update更新, Deletion删除)

    // === 双缓存指针 ===
    this.alternate = null;      // 指向 current / workInProgress 对应的镜像节点
  }
}`}
    >
      <div className="space-y-5">
        {/* 控制切换栏 */}
        <div className="flex gap-2 border-b border-slate-200 pb-2">
          {[
            { id: 'fiber-tree', label: '1. Fiber 链表树结构 (child / sibling / return)' },
            { id: 'double-buffer', label: '2. 双缓存机制 (current vs workInProgress)' },
            { id: 'diff-rules', label: '3. Diff 算法三大约束优化' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 视图 1：Fiber 树链表可视化 */}
        {activeTab === 'fiber-tree' && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                <GitBranch className="w-4 h-4 text-indigo-600" />
                JSX 转化为单向链表结构的 Fiber Tree
              </span>
              <span className="text-[11px] text-slate-400">时间分片可中断遍历的基础</span>
            </div>

            {/* 图解框 */}
            <div className="p-4 bg-slate-900 text-slate-100 rounded-xl text-xs space-y-3 font-mono">
              <div className="text-emerald-400 font-bold">// 渲染示例 JSX 结构：</div>
              <pre className="text-[11px] text-slate-300 bg-slate-800 p-2.5 rounded-lg border border-slate-700">
{`<App>
  <Header />
  <Content>
    <Sidebar />
    <Feed />
  </Content>
</App>`}
              </pre>

              <div className="text-indigo-400 font-bold pt-2">// Fiber 节点指针连接拓扑：</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-center text-xs">
                <div className="p-3 bg-indigo-950/80 border border-indigo-700 rounded-lg">
                  <div className="font-bold text-indigo-300">Fiber: App</div>
                  <div className="text-[10px] text-slate-400 mt-1">.child ➔ &lt;Header&gt;</div>
                </div>

                <div className="p-3 bg-indigo-950/80 border border-indigo-700 rounded-lg">
                  <div className="font-bold text-indigo-300">Fiber: Header</div>
                  <div className="text-[10px] text-slate-400 mt-1">.sibling ➔ &lt;Content&gt;</div>
                  <div className="text-[10px] text-slate-400">.return ➔ &lt;App&gt;</div>
                </div>

                <div className="p-3 bg-indigo-950/80 border border-indigo-700 rounded-lg">
                  <div className="font-bold text-indigo-300">Fiber: Content</div>
                  <div className="text-[10px] text-slate-400 mt-1">.child ➔ &lt;Sidebar&gt;</div>
                  <div className="text-[10px] text-slate-400">.return ➔ &lt;App&gt;</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 视图 2：双缓存机制 */}
        {activeTab === 'double-buffer' && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-600" />
                双缓存（Double Buffering）无缝切换模型
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Current Fiber Tree (屏幕当前显示)
                </div>
                <p className="text-emerald-800 leading-relaxed">
                  当前屏幕上用户正在肉眼可见的 DOM 节点所映射的 Fiber 树。代表已经完成渲染并提交上屏的状态。
                </p>
                <div className="p-2 bg-white rounded border border-emerald-200 font-mono text-[11px] text-emerald-700 font-bold">
                  fiber.alternate ➔ 指向 workInProgress 树
                </div>
              </div>

              <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl space-y-2">
                <div className="font-bold text-indigo-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  workInProgress Fiber Tree (后台构建中)
                </div>
                <p className="text-indigo-800 leading-relaxed">
                  当触发 setState 时，React 在内存中后台创建这棵树，进行优先级调度、可中断 Diff 计算。计算完毕后只需 1 行指针切换即可完成极致平滑刷新！
                </p>
                <div className="p-2 bg-white rounded border border-indigo-200 font-mono text-[11px] text-indigo-700 font-bold">
                  root.current = workInProgress
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 视图 3：Diff 算法规则 */}
        {activeTab === 'diff-rules' && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3 text-xs">
            <h4 className="font-bold text-slate-800">React 调和与 Diff 算法的 3 大核心黄金准则：</h4>
            <div className="space-y-2.5">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <strong className="text-indigo-700 block mb-0.5">1. 同层级比较 (Tree Diff - O(n) 时间复杂度)：</strong>
                <span className="text-slate-600">React 只会对同一层级的节点进行比较，如果一个节点跨越了父子层级移动，React 不会尝试复用，而是直接销毁旧节点并在新位置重新创建。</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <strong className="text-indigo-700 block mb-0.5">2. 组件类型不同即销毁 (Component Diff)：</strong>
                <span className="text-slate-600">如果节点类型发生改变（如从 &lt;div&gt; 变为 &lt;p&gt;，或从 &lt;UserCard&gt; 变为 &lt;AdminCard&gt;），React 会直接判定为完全不同的组件树，触发完全卸载并重新挂载。</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <strong className="text-indigo-700 block mb-0.5">3. 唯一 Key 判定位置移动 (Element Diff)：</strong>
                <span className="text-slate-600">同一层级的兄弟节点集合通过唯一的 key 标识。在增删或排序操作时，通过寻找旧集合中 key 相同的节点，只需更新 DOM 位置而避免昂贵的销毁重建。</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </DemoContainer>
  );
}
