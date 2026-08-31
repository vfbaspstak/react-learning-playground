import React, { useSyncExternalStore, useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import { Wifi, WifiOff, Monitor, Bell, Radio, Database, ShieldCheck } from 'lucide-react';

/**
 * 1. 外部独立微数据源 (External Store) 模拟 EventEmitter
 */
class CounterStore {
  constructor() {
    this.state = 100;
    this.listeners = new Set();
  }

  getSnapshot = () => {
    return this.state;
  };

  subscribe = (listener) => {
    this.listeners.add(listener);
    // 返回注销函数
    return () => {
      this.listeners.delete(listener);
    };
  };

  increment = () => {
    this.state += 1;
    this.emitChange();
  };

  decrement = () => {
    this.state -= 1;
    this.emitChange();
  };

  emitChange = () => {
    for (const listener of this.listeners) {
      listener();
    }
  };
}

const globalCounterStore = new CounterStore();

/**
 * 2. 封装订阅外部原生 window.navigator.onLine 状态的自定义 Hook
 */
function useOnlineStatus() {
  return useSyncExternalStore(
    // 订阅函数
    (callback) => {
      window.addEventListener('online', callback);
      window.addEventListener('offline', callback);
      return () => {
        window.removeEventListener('online', callback);
        window.removeEventListener('offline', callback);
      };
    },
    // 客户端快照获取函数
    () => navigator.onLine,
    // 服务端渲染 SSR 快照获取函数 (可选)
    () => true
  );
}

/**
 * 3. 封装订阅窗口宽度媒体查询的 Hook
 */
function useWindowWidth() {
  return useSyncExternalStore(
    (callback) => {
      window.addEventListener('resize', callback);
      return () => window.removeEventListener('resize', callback);
    },
    () => window.innerWidth
  );
}

/**
 * 知识点 27：useSyncExternalStore 订阅外部原生数据源
 */
export default function Demo27_UseSyncExternalStore() {
  // 订阅浏览器网络状态
  const isOnline = useOnlineStatus();
  // 订阅浏览器视口宽度
  const windowWidth = useWindowWidth();
  // 订阅外部非 React Store 状态
  const externalCount = useSyncExternalStore(
    globalCounterStore.subscribe,
    globalCounterStore.getSnapshot
  );

  return (
    <DemoContainer
      number={27}
      title="useSyncExternalStore 订阅外部原生数据源 (防 Tearing 撕裂)"
      category="八、React 18 与底层机制"
      description="useSyncExternalStore 是 React 18 专门为状态管理库（如 Redux、Zustand）和外部原生事件（如 navigator.onLine、matchMedia、WebSocket）引入的专用 Hook。它能够在并发渲染（Concurrent Mode）环境下完全杜绝「界面状态撕裂（Tearing）」，确保多组件在同一帧渲染中读取到 100% 同步一致的外部快照。"
      tags={['useSyncExternalStore', 'React 18', '外部 Store', 'Tearing撕裂防护', '网络状态监听']}
      takeaways={[
        '语法：useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?)',
        'subscribe：接收一个通知回调并在数据改变时触发，同时返回注销清理函数',
        'getSnapshot：必须返回不可变快照，若数据未变需返回相同引用避免无限渲染循环',
        '替代传统的 useEffect + setState 订阅模式，消除并发模式下由于非同步调度引发的局部数据不一致',
      ]}
      pitfalls={[
        'getSnapshot 函数如果每次都返回一个新创建的对象字面量（如 () => ({ width: 100 })），会导致 React 判定快照永恒变动而陷入无限重渲染死循环！',
      ]}
      sourceCode={`import React, { useSyncExternalStore } from 'react';

// 1. 订阅浏览器网络在线/离线状态
function useOnlineStatus() {
  return useSyncExternalStore(
    (callback) => {
      window.addEventListener('online', callback);
      window.addEventListener('offline', callback);
      return () => {
        window.removeEventListener('online', callback);
        window.removeEventListener('offline', callback);
      };
    },
    () => navigator.onLine // 返回不可变基础值
  );
}

export default function App() {
  const isOnline = useOnlineStatus();

  return (
    <div>
      <h3>当前网络状态：{isOnline ? '🟢 在线' : '🔴 离线'}</h3>
    </div>
  );
}`}
    >
      <div className="space-y-5">
        {/* 场景 1：原生浏览器状态实时订阅 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                {isOnline ? <Wifi className="w-4 h-4 text-emerald-600" /> : <WifiOff className="w-4 h-4 text-rose-600" />}
                1. 浏览器网络在线监听 (navigator.onLine)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                isOnline ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {isOnline ? '🟢 Network Online (已联网)' : '🔴 Network Offline (已断网)'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              在浏览器开发者工具 Network 面板切换 Offline 可即时响应测试。
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                <Monitor className="w-4 h-4 text-indigo-600" />
                2. 视口宽度监听 (window.innerWidth)
              </span>
            </div>
            <div className="text-xl font-bold font-mono text-indigo-900">
              {windowWidth} px
            </div>
            <p className="text-[11px] text-slate-400">
              拖动缩放浏览器窗口宽度，此处将无撕裂实时同步最新像素值。
            </p>
          </div>
        </div>

        {/* 场景 2：订阅独立于 React 外的第三方 Store 实例 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-indigo-600" />
              3. 订阅外部原生 JavaScript Store 实例 (类似 Redux/Zustand 底层机制)
            </span>
            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
              Pure JS Store
            </span>
          </div>

          <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
            <span className="text-xs text-slate-600">外部 Store 当前快照值 (Snapshot Value)：</span>
            <span className="text-xl font-black font-mono text-indigo-600">{externalCount}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => globalCounterStore.increment()}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold"
            >
              外部 Store + 1 (increment)
            </button>
            <button
              onClick={() => globalCounterStore.decrement()}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
            >
              外部 Store - 1 (decrement)
            </button>
          </div>
        </div>
      </div>
    </DemoContainer>
  );
}
