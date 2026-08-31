import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import { User, ShieldCheck, Star } from 'lucide-react';

/**
 * 子组件 1：用户卡片组件
 * 演示：Props 解构、默认参数 (defaultProps 替代方案)、自定义样式传递
 */
function UserCard({
  name = '匿名用户',
  role = '普通访客',
  level = 1,
  isActive = false,
  badgeColor = 'bg-blue-500',
  onUpgrade,
}) {
  return (
    <div className={`p-4 rounded-xl border transition-all ${
      isActive ? 'border-indigo-400 bg-indigo-50/40 shadow-sm' : 'border-slate-200 bg-white'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold border border-slate-200">
            <User className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-800 text-sm">{name}</span>
              <span className={`text-[10px] text-white px-1.5 py-0.5 rounded font-medium ${badgeColor}`}>
                Lv.{level}
              </span>
            </div>
            <span className="text-xs text-slate-500">{role}</span>
          </div>
        </div>

        <button
          onClick={onUpgrade}
          className="px-2.5 py-1 text-xs rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition font-medium"
        >
          升级等级
        </button>
      </div>
    </div>
  );
}

/**
 * 子组件 2：通用容器卡片
 * 演示：props.children 插槽、组件嵌套与组合
 */
function CardContainer({ title, icon, children, footerText }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
      <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border-b border-slate-100 font-bold text-xs text-slate-700">
        {icon}
        <span>{title}</span>
      </div>
      {/* 渲染外部传入的 children 虚拟 DOM */}
      <div className="p-4">{children}</div>
      {footerText && (
        <div className="px-4 py-2 bg-slate-50/50 border-t border-slate-100 text-[11px] text-slate-400">
          {footerText}
        </div>
      )}
    </div>
  );
}

/**
 * 主演示组件
 */
export default function Demo02_ComponentsProps() {
  const [levelAlice, setLevelAlice] = useState(3);
  const [levelBob, setLevelBob] = useState(1);

  return (
    <DemoContainer
      number={2}
      title="函数组件与 Props 传参及 Children 插槽"
      category="一、基础核心语法"
      description="React 组件是构建 UI 的核心乐高积木。Props（Properties）是父组件向子组件单向传递数据的方式。Props 拥有只读性（纯函数原则），并通过 props.children 支持任意 JSX 嵌套组合。"
      tags={['函数组件', 'Props', '解构', 'children', '默认值']}
      takeaways={[
        '函数组件本质是一个接收 props 并返回 JSX 的 JavaScript 函数',
        'Props 是单向数据流（只读），严禁在子组件内部直接修改 props 属性（props.x = 1 会报错或导致非预期行为）',
        '推荐在函数参数签名处直接使用 ES6 解构语法：function User({ name, age = 18 })',
        'props.children 能够捕获组件标签内的所有嵌套内容，是实现通用容器和插槽的基石',
      ]}
      pitfalls={[
        'React 组件名称首字母必须大写（例如 UserCard），小写名称会被当作原生 HTML 标签编译',
        '不能在子组件内部修改 props，修改状态必须通过父组件传递的回调函数（如 onUpgrade）通知父级修改',
      ]}
      sourceCode={`// 1. 定义接收 props 并在入参处解构与赋默认值的函数组件
function UserCard({ name = '匿名用户', role = '访客', level = 1, onUpgrade }) {
  return (
    <div className="user-card">
      <h4>{name} (Lv.{level})</h4>
      <p>身份：{role}</p>
      {/* 触发父组件传递的回调函数 */}
      <button onClick={onUpgrade}>升级</button>
    </div>
  );
}

// 2. 利用 props.children 实现容器插槽组件
function CardWrapper({ title, children }) {
  return (
    <div className="card-box">
      <h3>{title}</h3>
      {/* 渲染嵌套在标签内部的所有子元素 */}
      <div className="card-body">{children}</div>
    </div>
  );
}

// 3. 父组件调用并传递各种类型的 props（字符串、数字、布尔、函数、JSX）
export default function App() {
  const [level, setLevel] = useState(1);

  return (
    <CardWrapper title="团队成员面板">
      <UserCard
        name="张三"
        role="前端架构师"
        level={level}
        onUpgrade={() => setLevel(prev => prev + 1)}
      />
    </CardWrapper>
  );
}`}
    >
      <div className="space-y-4">
        {/* 使用 CardContainer 作为插槽包裹 */}
        <CardContainer
          title="团队成员卡片列表（Props 传递与 Children 组合）"
          icon={<ShieldCheck className="w-4 h-4 text-indigo-600" />}
          footerText="* 点击【升级等级】按钮将通过父组件传递的回调函数修改 State"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 完整传递 props */}
            <UserCard
              name="Alice (高级前端)"
              role="Tech Lead"
              level={levelAlice}
              isActive={true}
              badgeColor="bg-indigo-600"
              onUpgrade={() => setLevelAlice((prev) => prev + 1)}
            />

            {/* 演示默认 props 缺省生效 */}
            <UserCard
              name="Bob (新手开发者)"
              level={levelBob}
              badgeColor="bg-amber-500"
              onUpgrade={() => setLevelBob((prev) => prev + 1)}
            />
          </div>
        </CardContainer>

        {/* 另一个 CardContainer 演示嵌套复杂 Children */}
        <CardContainer
          title="自由嵌套 Children 区域"
          icon={<Star className="w-4 h-4 text-amber-500" />}
        >
          <div className="p-3 bg-indigo-50/50 rounded-lg text-xs text-indigo-900 border border-indigo-100 flex items-center justify-between">
            <div>
              <p className="font-bold">✨ props.children 优势：</p>
              <p className="mt-0.5">可以在父组件中随心所欲放置任意文本、按钮、甚至是其他嵌套组件！</p>
            </div>
            <button
              onClick={() => {
                setLevelAlice(3);
                setLevelBob(1);
              }}
              className="px-3 py-1 bg-white border border-indigo-200 rounded-md text-xs font-semibold hover:bg-indigo-100 transition"
            >
              重置等级
            </button>
          </div>
        </CardContainer>
      </div>
    </DemoContainer>
  );
}
