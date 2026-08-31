import React, { useState, useEffect } from 'react';
import DemoContainer from '../components/DemoContainer';
import { Sparkles, Monitor, Database, Sliders, Clock } from 'lucide-react';

// ==================== 1. 自定义 Hook 1: useLocalStorage ====================
function useLocalStorage(key, initialValue) {
  // 从 localStorage 读取或使用默认值
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  // 更新 value 时同步到 localStorage
  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
}

// ==================== 2. 自定义 Hook 2: useWindowSize ====================
function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowSize;
}

// ==================== 3. 自定义 Hook 3: useCounter ====================
function useCounter(initialValue = 0, { min = 0, max = 100, step = 1 } = {}) {
  const [count, setCount] = useState(initialValue);

  const increment = () => setCount((c) => Math.min(max, c + step));
  const decrement = () => setCount((c) => Math.max(min, c - step));
  const reset = () => setCount(initialValue);

  return { count, increment, decrement, reset, setCount };
}

// ==================== 4. 自定义 Hook 4: useDebounce ====================
function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * 主演示组件
 */
export default function Demo09_CustomHooks() {
  // 使用自定义 Hook 1: 本地存储状态
  const [savedNote, setSavedNote] = useLocalStorage('react_learn_note', '我的自定义 Hook 笔记');

  // 使用自定义 Hook 2: 响应式视口尺寸
  const { width, height } = useWindowSize();

  // 使用自定义 Hook 3: 计数器
  const { count, increment, decrement, reset } = useCounter(10, { min: 0, max: 50, step: 2 });

  // 使用自定义 Hook 4: 防抖搜索
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 400);

  return (
    <DemoContainer
      number={9}
      title="自定义 Hook 封装与 Hook 使用规则"
      category="六、性能优化与封装"
      description="自定义 Hook 是一个函数名以 use 开头、内部能够调用其他 React Hooks 的普通 JavaScript 函数。它允许我们将组件中的状态逻辑抽离为纯粹可复用的模块，实现极致的代码高内聚与关注点分离。"
      tags={['Custom Hook', '逻辑复用', 'useLocalStorage', 'useWindowSize', 'Hook规则']}
      takeaways={[
        '自定义 Hook 必须以 use 开头命名（如 useCounter, useAuth），以便 ESLint 插件校验 Hook 规则',
        'Hook 规则 1：只在 React 函数组件或自定义 Hook 的最顶层调用，严禁在循环、条件分支或嵌套函数中调用',
        'Hook 规则 2：只在 React 的函数组件或自定义 Hook 中调用，不能在普通 JS 函数中调用',
        '每次调用自定义 Hook，其内部生成的 State 都是完全独立隔离的，不会在多个组件间产生冲突',
      ]}
      pitfalls={[
        '在 if 条件分支中调用 Hook（如 if (isLogged) useEffect(...)）会直接导致 React 内部 Fiber 链表索引错乱而崩溃',
        '自定义 Hook 共享的是「状态逻辑」，而不是「状态数据」本身；如果需要共享同一份数据单例，请结合 useContext',
      ]}
      sourceCode={`// 1. 封装通用的 LocalStorage 持久化 Hook
import { useState, useEffect } from 'react';

export function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

// 2. 封装监听窗口尺寸的 Hook
export function useWindowSize() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const handleResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
}`}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Hook 1: useLocalStorage */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 pb-2 border-b border-slate-100">
            <Database className="w-4 h-4 text-indigo-600" />
            <span>1. useLocalStorage(key, init)</span>
          </div>
          <p className="text-xs text-slate-500">在输入框输入，内容自动持久化至浏览器 LocalStorage：</p>
          <input
            type="text"
            value={savedNote}
            onChange={(e) => setSavedNote(e.target.value)}
            className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="text-[11px] text-slate-400">
            刷新页面后此值仍然保持！
          </div>
        </div>

        {/* Hook 2: useWindowSize */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 pb-2 border-b border-slate-100">
            <Monitor className="w-4 h-4 text-indigo-600" />
            <span>2. useWindowSize()</span>
          </div>
          <p className="text-xs text-slate-500">实时监听浏览器窗口 resize 事件：</p>
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded border border-indigo-100">
              宽 Width: {width}px
            </span>
            <span className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded border border-indigo-100">
              高 Height: {height}px
            </span>
          </div>
        </div>

        {/* Hook 3: useCounter */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 pb-2 border-b border-slate-100">
            <Sliders className="w-4 h-4 text-indigo-600" />
            <span>3. useCounter(init, options) (范围 0~50, 步长 2)</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold font-mono text-indigo-600 bg-slate-100 px-3 py-1 rounded">
              count = {count}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={decrement}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold"
              >
                -2
              </button>
              <button
                onClick={increment}
                className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold"
              >
                +2
              </button>
              <button
                onClick={reset}
                className="px-2.5 py-1 bg-rose-50 text-rose-600 border border-rose-200 rounded text-xs font-semibold"
              >
                重置
              </button>
            </div>
          </div>
        </div>

        {/* Hook 4: useDebounce */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 pb-2 border-b border-slate-100">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span>4. useDebounce(value, 400ms)</span>
          </div>
          <input
            type="text"
            placeholder="连续快速输入测试防抖..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="text-xs text-slate-600 flex items-center justify-between">
            <span>实时输入: <code className="text-slate-800">{searchTerm || '(空)'}</code></span>
            <span>防抖锁定: <code className="text-indigo-600 font-bold">{debouncedSearch || '(空)'}</code></span>
          </div>
        </div>
      </div>
    </DemoContainer>
  );
}
