import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import { MousePointer, Box, Sparkles, Layers, ArrowRight } from 'lucide-react';

/**
 * 1. 经典 Render Props 模式封装：鼠标坐标捕获器
 * 核心：通过 children 作为一个函数（Function as a Child），把内部状态传递给外部决定渲染结构
 */
function MouseTracker({ render, children }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (event) => {
    // 获取相对容器内的坐标
    const rect = event.currentTarget.getBoundingClientRect();
    setPosition({
      x: Math.round(event.clientX - rect.left),
      y: Math.round(event.clientY - rect.top),
    });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative p-6 bg-slate-900 text-white rounded-2xl border border-slate-800 cursor-crosshair overflow-hidden select-none min-h-[220px] flex flex-col justify-between"
    >
      <div className="text-xs text-slate-400 font-mono">
        🖱️ 在此黑板区域内移动鼠标，观察 Render Props 与内部数据透出机制
      </div>

      {/* 优先调用 render prop，其次调用 children 函数 */}
      {render ? render(position) : typeof children === 'function' ? children(position) : null}

      {/* 动态光标跟随光晕 */}
      <div
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: 'translate(-50%, -50%)',
        }}
        className="pointer-events-none absolute w-16 h-16 bg-indigo-500/25 rounded-full blur-xl transition-transform duration-75"
      />
    </div>
  );
}

/**
 * 知识点 32：Render Props (渲染属性) 设计模式
 */
export default function Demo32_RenderProps() {
  const [viewStyle, setViewStyle] = useState('radar');

  return (
    <DemoContainer
      number={32}
      title="Render Props (渲染属性) 模式与组件逻辑复用演进"
      category="二、渲染与控制流"
      description="Render Props 指在 React 组件间使用一个值为函数的 Prop 来共享状态和行为的代码复用技术。组件自身只专注管理状态与事件，将具体的渲染表现（UI）完全委托给该函数返回值。这是在 Hooks 诞生前（与 HOC 并立）最主流强大的复用模式。"
      tags={['Render Props', '组件复用', 'Function as Child', '设计模式', '演进历史']}
      takeaways={[
        '核心思想：将 UI 渲染权力完全下放。父组件定义「做什么」，Render Prop 决定「长什么样」',
        '写法形式：可以是 <Mouse render={coords => <Cat {...coords} />} /> 或者是 children as a function: <Mouse>{coords => ...}</Mouse>',
        '三大复用模式演进：Mixin (已淘汰) ➔ HOC (属性覆盖、嵌套地狱) ➔ Render Props (解决嵌套与类型推导，但易 JSX 缩进过深) ➔ Custom Hooks (现代最优雅方案)',
      ]}
      pitfalls={[
        '在 Render Prop 中如果直接使用匿名箭头函数，且使用了 React.PureComponent / memo，可能会因为每次重新创建函数引用而破坏子组件的浅比较优化',
      ]}
      sourceCode={`import React, { useState } from 'react';

// 1. 封装数据逻辑组件 (只管数据，不管 UI)
function MouseTracker({ children }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  return (
    <div onMouseMove={(e) => setPos({ x: e.clientX, y: e.clientY })}>
      {/* 调用作为子元素的函数，传递状态 */}
      {children(pos)}
    </div>
  );
}

// 2. 消费使用 (自由决定渲染结构)
export default function App() {
  return (
    <MouseTracker>
      {({ x, y }) => (
        <h1>当前鼠标坐标：X: {x}, Y: {y}</h1>
      )}
    </MouseTracker>
  );
}`}
    >
      <div className="space-y-4">
        {/* 表现风格切换 */}
        <div className="flex gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setViewStyle('radar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewStyle === 'radar'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            表现形式 A：坐标雷达数字卡
          </button>
          <button
            onClick={() => setViewStyle('badge')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewStyle === 'badge'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            表现形式 B：物理跟随徽章
          </button>
        </div>

        {/* 核心 Render Props 实例演示 */}
        <MouseTracker>
          {(coords) => {
            if (viewStyle === 'radar') {
              return (
                <div className="p-4 bg-slate-800/80 backdrop-blur rounded-xl border border-slate-700 max-w-sm space-y-2">
                  <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs">
                    <MousePointer className="w-4 h-4" />
                    <span>Render Props 动态输出坐标数据：</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-2 bg-slate-900/90 rounded-lg">
                      <span className="text-[10px] text-slate-400 block">X 轴偏移</span>
                      <span className="text-xl font-bold font-mono text-emerald-400">{coords.x} px</span>
                    </div>
                    <div className="p-2 bg-slate-900/90 rounded-lg">
                      <span className="text-[10px] text-slate-400 block">Y 轴偏移</span>
                      <span className="text-xl font-bold font-mono text-purple-400">{coords.y} px</span>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div className="text-center py-6">
                <span className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full text-xs font-bold shadow-lg inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  当前位置: [{coords.x}, {coords.y}]
                </span>
              </div>
            );
          }}
        </MouseTracker>

        {/* 演进对比小知识卡 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2 text-xs">
          <h4 className="font-bold text-slate-800">React 代码复用机制历史演变：</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <strong className="text-slate-700 block">1. HOC 高阶组件</strong>
              <span className="text-[11px] text-slate-500">外层包裹，容易出现 Props 命名冲突和嵌套包装地狱。</span>
            </div>
            <div className="p-2.5 bg-indigo-50 rounded-lg border border-indigo-200">
              <strong className="text-indigo-700 block">2. Render Props</strong>
              <span className="text-[11px] text-indigo-900">动态函数注入，参数透明明确，但 JSX 缩进较深。</span>
            </div>
            <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200">
              <strong className="text-emerald-700 block">3. Custom Hooks (现代)</strong>
              <span className="text-[11px] text-emerald-900">扁平化函数调用，完全解耦 UI 与状态，现代 React 事实标准。</span>
            </div>
          </div>
        </div>
      </div>
    </DemoContainer>
  );
}
