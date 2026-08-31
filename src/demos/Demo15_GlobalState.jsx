import React, { createContext, useContext, useReducer } from 'react';
import DemoContainer from '../components/DemoContainer';
import { User, Bell, Palette, Globe, Shield, Send } from 'lucide-react';

// ==================== 1. 全局 Store 状态与 Reducer ====================
const GlobalStateContext = createContext();
const GlobalDispatchContext = createContext();

const initialGlobalState = {
  user: { name: 'Alex (架构师)', isLogin: true, role: 'Admin' },
  notifications: ['🚀 欢迎体验迷你全局状态 Store', '🔔 您有一条待办任务'],
  themeColor: 'indigo', // 'indigo' | 'emerald' | 'violet'
};

function globalReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, user: { name: action.payload, isLogin: true, role: 'VIP' } };
    case 'LOGOUT':
      return { ...state, user: { name: '访客', isLogin: false, role: 'Guest' } };
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.payload, ...state.notifications] };
    case 'CLEAR_NOTIFICATIONS':
      return { ...state, notifications: [] };
    case 'SET_THEME':
      return { ...state, themeColor: action.payload };
    default:
      return state;
  }
}

// 封装全局 Provider 容器组件
function GlobalStoreProvider({ children }) {
  const [state, dispatch] = useReducer(globalReducer, initialGlobalState);

  return (
    <GlobalStateContext.Provider value={state}>
      <GlobalDispatchContext.Provider value={dispatch}>
        {children}
      </GlobalDispatchContext.Provider>
    </GlobalStateContext.Provider>
  );
}

// 封装自定义消费 Hooks
function useGlobalState() {
  return useContext(GlobalStateContext);
}

function useGlobalDispatch() {
  return useContext(GlobalDispatchContext);
}

// ==================== 2. 多个跨级消费业务组件 ====================

// 模块 A: 顶栏用户信息
function GlobalHeader() {
  const { user, themeColor } = useGlobalState();
  const dispatch = useGlobalDispatch();

  const themeClasses = {
    indigo: 'bg-indigo-600',
    emerald: 'bg-emerald-600',
    violet: 'bg-purple-600',
  };

  return (
    <div className={`p-4 rounded-xl text-white ${themeClasses[themeColor] || 'bg-indigo-600'} shadow-sm flex items-center justify-between`}>
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold">
          <User className="w-4 h-4" />
        </div>
        <div>
          <h4 className="font-bold text-xs">{user.name}</h4>
          <span className="text-[10px] bg-white/30 px-1.5 py-0.5 rounded font-mono">{user.role}</span>
        </div>
      </div>

      <button
        onClick={() => dispatch({ type: user.isLogin ? 'LOGOUT' : 'LOGIN', payload: 'Emma (全栈开发)' })}
        className="px-3 py-1 bg-white text-slate-800 rounded-lg text-xs font-semibold hover:bg-slate-100 transition"
      >
        {user.isLogin ? '全局登出' : '模拟登录'}
      </button>
    </div>
  );
}

// 模块 B: 通知中心触发器
function NotificationPanel() {
  const { notifications } = useGlobalState();
  const dispatch = useGlobalDispatch();
  const [inputVal, setInputVal] = React.useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    dispatch({ type: 'ADD_NOTIFICATION', payload: `📩 ${inputVal}` });
    setInputVal('');
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
          <Bell className="w-4 h-4 text-indigo-600" />
          <span>全局通知中心 ({notifications.length})</span>
        </div>
        <button
          onClick={() => dispatch({ type: 'CLEAR_NOTIFICATIONS' })}
          className="text-[11px] text-slate-400 hover:text-rose-600 transition"
        >
          清空通知
        </button>
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          placeholder="向全局派发新通知..."
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 flex-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
        >
          <Send className="w-3 h-3" />
          派发
        </button>
      </form>

      <div className="space-y-1.5 max-h-28 overflow-y-auto">
        {notifications.map((msg, idx) => (
          <div key={idx} className="p-2 bg-slate-50 text-slate-700 text-xs rounded border border-slate-100">
            {msg}
          </div>
        ))}
      </div>
    </div>
  );
}

// 模块 C: 全局主题色调音台
function ThemeSelector() {
  const { themeColor } = useGlobalState();
  const dispatch = useGlobalDispatch();

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
      <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800 pb-2 border-b border-slate-100">
        <Palette className="w-4 h-4 text-indigo-600" />
        <span>全局主题色切换 (Theme Switcher)</span>
      </div>
      <div className="flex items-center gap-3">
        {[
          { id: 'indigo', label: '靛蓝 Indigo', color: 'bg-indigo-600' },
          { id: 'emerald', label: '翡翠绿 Emerald', color: 'bg-emerald-600' },
          { id: 'violet', label: '暗紫 Violet', color: 'bg-purple-600' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => dispatch({ type: 'SET_THEME', payload: t.id })}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
              themeColor === t.id ? 'border-slate-800 bg-slate-100 font-bold' : 'border-slate-200'
            }`}
          >
            <span className={`w-3 h-3 rounded-full ${t.color}`} />
            <span>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * 主演示组件
 */
export default function Demo15_GlobalState() {
  return (
    <DemoContainer
      number={15}
      title="useContext + useReducer 简易全局 Store"
      category="五、通信与状态管理"
      description="不需要引入 Redux、Zustand 等任何重型第三方库，仅利用 React 内置的 useContext + useReducer 原生组合，即可构建出类型清晰、单向数据流、跨组件共享的轻量级全局状态管理架构。"
      tags={['全局状态', 'useContext', 'useReducer', 'Store架构', '无第三方库']}
      takeaways={[
        '分离 StateContext 与 DispatchContext：避免只需要 dispatch 的组件因 state 改变而无谓重渲染',
        '封装自定义 Hook（useGlobalState / useGlobalDispatch）能够大幅简化子组件消费代码',
        '统一通过 Action (type + payload) 驱动全局状态流转，逻辑严密、易于调试',
      ]}
      pitfalls={[
        '如果全局状态非常庞大且高频更新（如 60fps 动画或频繁按键），建议拆分为多个小型 Context 或选用微状态库',
      ]}
      sourceCode={`// 1. 创建双 Context
import React, { createContext, useContext, useReducer } from 'react';

const StateContext = createContext();
const DispatchContext = createContext();

function reducer(state, action) {
  switch(action.type) {
    case 'LOGIN': return { ...state, user: action.payload };
    default: return state;
  }
}

// 2. 导出 Provider 包裹根组件
export function GlobalStoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, { user: null });
  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
}

// 3. 封装便捷 Hook
export const useStore = () => useContext(StateContext);
export const useDispatch = () => useContext(DispatchContext);`}
    >
      <GlobalStoreProvider>
        <div className="space-y-4">
          <GlobalHeader />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <NotificationPanel />
            <ThemeSelector />
          </div>
        </div>
      </GlobalStoreProvider>
    </DemoContainer>
  );
}
