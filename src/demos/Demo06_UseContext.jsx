import React, { useState, useContext, createContext } from 'react';
import DemoContainer from '../components/DemoContainer';
import { Sun, Moon, Palette, Layers, UserCheck } from 'lucide-react';

// 1. 创建全局主题与用户信息 Context
const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {},
});

const UserAuthContext = createContext({
  user: null,
  login: () => {},
  logout: () => {},
});

/**
 * 孙子组件（深层嵌套）：通过 useContext 直接读取祖先提供的数据
 */
function DeepChildToolbar() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { user, login, logout } = useContext(UserAuthContext);

  return (
    <div className={`p-4 rounded-xl border transition-all ${
      theme === 'dark' ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
    }`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-500" />
            <span className="text-xs font-bold">三层嵌套孙组件 (DeepChildToolbar)</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            未经过任何父级 props 传递，直接从 Context 获取主题与鉴权状态！
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              theme === 'dark'
                ? 'bg-amber-400 text-slate-900 border-amber-300 hover:bg-amber-300'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
            }`}
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            切换主题 ({theme})
          </button>

          {user ? (
            <button
              onClick={logout}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 transition"
            >
              登出
            </button>
          ) : (
            <button
              onClick={() => login('张三 (前端架构师)')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition"
            >
              登录
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 中间层组件：单纯作为结构容器，不关心 theme 和 user
 */
function IntermediateContainer() {
  return (
    <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
        <span>📦 中间容器组件 (IntermediateContainer) —— 纯透传容器，零 Props 接收</span>
        <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded">无 Props Drilling</span>
      </div>
      <DeepChildToolbar />
    </div>
  );
}

/**
 * 另一个兄弟消费组件
 */
function UserStatusHeader() {
  const { user } = useContext(UserAuthContext);
  const { theme } = useContext(ThemeContext);

  return (
    <div className={`p-3 rounded-lg border flex items-center justify-between text-xs ${
      theme === 'dark' ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-indigo-50/50 border-indigo-100 text-indigo-900'
    }`}>
      <div className="flex items-center gap-2">
        <UserCheck className="w-4 h-4 text-indigo-600" />
        <span className="font-semibold">当前全局用户状态：</span>
        <span>{user ? `已登录：${user}` : '未登录访客'}</span>
      </div>
      <span className="text-[10px] font-mono uppercase bg-white/80 px-2 py-0.5 rounded border border-slate-200 text-slate-600">
        Theme: {theme}
      </span>
    </div>
  );
}

/**
 * 主演示组件
 */
export default function Demo06_UseContext() {
  const [theme, setTheme] = useState('light');
  const [user, setUser] = useState('李四 (资深开发)');

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const login = (name) => setUser(name);
  const logout = () => setUser(null);

  return (
    <DemoContainer
      number={6}
      title="useContext 跨组件层级状态共享"
      category="四、核心 Hooks 实战"
      description="在典型 React 应用中，数据通过 props 由父向子单向传递。当许多深层嵌套组件都需要访问某些全局数据（如主题、登录态、国际化语言）时，逐级传递 props（Props Drilling）会极其繁琐。Context 提供了跨越层级直接注入数据的解法。"
      tags={['useContext', 'createContext', 'Provider', '跨层级通信', 'Props Drilling']}
      takeaways={[
        'createContext(defaultValue) 创建一个 Context 对象',
        '<MyContext.Provider value={...}> 用于在树的上层提供共享数据',
        '子组件调用 const data = useContext(MyContext) 即可随时消费最新数据',
        '当 Provider 的 value 改变时，所有消费了该 Context 的后代组件都会自动重新渲染',
      ]}
      pitfalls={[
        'Context 的设计初衷是低频变化的全局状态（如主题、语言、用户鉴权）；高频变动的数据放入单一 Context 会导致所有消费组件频繁重渲染',
        'Provider 的 value 尽量避免直接写内联对象（如 value={{ a, b }}），否则每次父组件渲染都会生成新引用引发子组件不必要的 re-render，建议用 useMemo 或 useState 包裹',
      ]}
      sourceCode={`// 1. 创建 Context 对象
import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext('light');

// 2. 祖先组件提供 Provider
export function App() {
  const [theme, setTheme] = useState('light');

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <ParentComponent />
    </ThemeContext.Provider>
  );
}

// 3. 中间组件无需传递任何 props
function ParentComponent() {
  return <ChildComponent />;
}

// 4. 深层子组件直接通过 useContext 消费
function ChildComponent() {
  const { theme, setTheme } = useContext(ThemeContext);

  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      当前主题: {theme} (点击切换)
    </button>
  );
}`}
    >
      {/* 祖先层：注入 Context Provider */}
      <ThemeContext.Provider value={{ theme, toggleTheme }}>
        <UserAuthContext.Provider value={{ user, login, logout }}>
          <div className="space-y-4">
            <UserStatusHeader />
            <IntermediateContainer />
          </div>
        </UserAuthContext.Provider>
      </ThemeContext.Provider>
    </DemoContainer>
  );
}
