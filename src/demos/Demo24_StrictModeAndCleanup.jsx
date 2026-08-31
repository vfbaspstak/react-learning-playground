import React, { useState, useEffect, useCallback, useRef } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { ShieldCheck, Flame, RefreshCw, Power } from 'lucide-react';

/**
 * 模拟受严格模式双重挂载检查的监听器组件
 */
function ListenerTester({ onLog }) {
  const [clickCount, setClickCount] = useState(0);
  const onLogRef = useRef(onLog);
  onLogRef.current = onLog;

  useEffect(() => {
    onLogRef.current?.('🟢 [Effect 挂载执行] window.addEventListener("click") 注册全局监听');

    const handleWindowClick = () => {
      setClickCount((c) => c + 1);
    };

    window.addEventListener('click', handleWindowClick);

    // 清理函数（StrictMode 下会立即执行一次该清理，再重新运行挂载）
    return () => {
      onLogRef.current?.('🔴 [Effect 清理函数] window.removeEventListener("click") 彻底注销监听');
      window.removeEventListener('click', handleWindowClick);
    };
  }, []);

  return (
    <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-2 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold text-slate-800">活跃监听组件 (ListenerTester)</span>
        <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-mono font-bold">
          窗口点击捕获次数: {clickCount}
        </span>
      </div>
      <p className="text-slate-500">
        由于正确配置了 removeEventListener 清理函数，无论组件如何反复卸载或在 StrictMode 下双重挂载，都不会发生事件多重累加绑定的内存泄漏事故！
      </p>
    </div>
  );
}

/**
 * 主演示组件
 */
export default function Demo24_StrictModeAndCleanup() {
  const [active, setActive] = useState(true);
  const [logs, setLogs] = useState([]);

  const addLog = useCallback((msg) => {
    setLogs((prev) => [`${msg}`, ...prev.slice(0, 15)]);
  }, []);

  return (
    <DemoContainer
      number={24}
      title="React 18 StrictMode 严格模式与双重挂载防漏"
      category="八、React 18 与底层机制"
      description="在 React 18 开发环境（Development Mode）下，<React.StrictMode> 会故意对所有组件执行【Mount -> Unmount -> Mount】的「双重挂载」测试流程。此机制的目的是为了帮助开发者及早发现遗漏清理函数导致的内存泄漏、重复订阅与非纯函数副作用。"
      tags={['StrictMode', '严格模式', '双重挂载', '内存泄漏', '清理函数规范']}
      takeaways={[
        '严格模式仅在开发环境下生效，生产构建（Production Build）会自动剥离，绝不影响线上性能',
        '所有订阅、定时器、事件监听、WebSocket 握手都必须在 useEffect 的 return 函数中完成对称注销',
        '开发时在控制台看到组件 console.log 打印了两次是完全正常的预期行为',
      ]}
      pitfalls={[
        '千万不要尝试关掉 StrictMode 来掩盖控制台打印两次的问题，这往往意味着代码本身存在未妥善清理的隐藏内存泄露！',
      ]}
      sourceCode={`import React, { StrictMode, useEffect } from 'react';

function SubscriptionComponent() {
  useEffect(() => {
    // 1. 创建外部连接/监听
    const connection = connectWebSocket();
    console.log('WS 连接建立');

    // 2. 严格模式会立即调用此清理函数，以验证断开逻辑是否健全
    return () => {
      console.log('WS 连接断开释放');
      connection.disconnect();
    };
  }, []);

  return <div>数据流监控组件</div>;
}

// 根入口用 StrictMode 包裹
export default function App() {
  return (
    <StrictMode>
      <SubscriptionComponent />
    </StrictMode>
  );
}`}
    >
      <div className="space-y-4">
        {/* 控制开关 */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="font-bold text-xs text-slate-800">清理函数健全性验证开关</span>
          </div>

          <button
            onClick={() => setActive((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              active
                ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {active ? '卸载组件 (触发注销清理)' : '挂载组件 (触发注册)'}
          </button>
        </div>

        {active ? (
          <ListenerTester onLog={addLog} />
        ) : (
          <div className="p-5 bg-slate-100 border border-slate-200 rounded-xl text-center text-xs text-slate-500 italic">
            组件已被卸载，全局点击事件监听已安全清除。
          </div>
        )}

        {/* 日志追踪 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="StrictMode 挂载/卸载清理函数日志流" />
      </div>
    </DemoContainer>
  );
}
