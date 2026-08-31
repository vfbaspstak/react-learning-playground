import React, { useState, useEffect } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { RefreshCw, AlertTriangle, CheckCircle2, Loader2, XOctagon } from 'lucide-react';

/**
 * 模拟远程服务端数据 API (支持模拟延迟、随机失败、与 AbortSignal 取消)
 */
function fetchUserDataMock(userId, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      // 模拟第 3 号用户触发服务器 500 异常
      if (userId === 'user_3') {
        reject(new Error('服务器 500 内部异常：查询用户超时'));
        return;
      }

      resolve({
        id: userId,
        name: userId === 'user_1' ? '张三 (前端工程师)' : '李四 (架构专家)',
        email: `${userId}@react-learning.dev`,
        stars: 128,
        bio: '专注于 React 性能优化与前端现代化工程建设。',
      });
    }, 1200);

    // 监听外部取消信号
    if (signal) {
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('请求已被用户或组件卸载中止 (Aborted)', 'AbortError'));
      });
    }
  });
}

/**
 * 主演示组件
 */
export default function Demo16_AsyncSideEffects() {
  const [selectedUserId, setSelectedUserId] = useState('user_1');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [logs, setLogs] = useState([]);

  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // 在 useEffect 中进行标准异步请求处理，并借助 AbortController 处理竞态与卸载取消
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    setLoading(true);
    setError(null);
    setData(null);
    addLog(`🚀 发起异步请求: fetchUserData("${selectedUserId}")`);

    fetchUserDataMock(selectedUserId, signal)
      .then((res) => {
        setData(res);
        setLoading(false);
        addLog(`✅ 成功获取用户数据: ${res.name}`);
      })
      .catch((err) => {
        if (err.name === 'AbortError') {
          addLog(`🛑 捕获 AbortError: 已安全丢弃旧请求响应，避免竞态覆盖`);
        } else {
          setError(err.message);
          setLoading(false);
          addLog(`❌ 请求失败: ${err.message}`);
        }
      });

    // 清理函数：如果用户在 1.2s 内快速切换了其他用户，立即取消上一次尚未返回的请求！
    return () => {
      controller.abort();
    };
  }, [selectedUserId]);

  return (
    <DemoContainer
      number={16}
      title="异步请求副作用、Loading 与 AbortController 竞态取消"
      category="七、高级架构与路由"
      description="在 React 中发起异步网络请求必须在 useEffect 中进行，并妥善管理 Loading 加载态、Success 数据展示和 Error 异常捕获三态。同时必须使用 AbortController 防范组件卸载后的内存泄漏与快速切换时的请求竞态（Race Condition）问题。"
      tags={['异步请求', 'Loading 状态', 'Error 处理', 'AbortController', '防竞态']}
      takeaways={[
        '网络请求三态模型：const [data, setData]、[loading, setLoading]、[error, setError]',
        '使用 AbortController：在 return 清理函数中调用 controller.abort()，能在组件卸载或依赖切换时立即中止请求',
        '必须判断 err.name === "AbortError" 并予以忽略，不要将其当作普通网络错误展示给用户',
      ]}
      pitfalls={[
        '竞态条件（Race Condition）：用户先后点击 A 和 B 用户，若 A 请求较慢后返回，可能会覆盖 B 的结果；使用 AbortController 可彻底解决此问题',
      ]}
      sourceCode={`import React, { useState, useEffect } from 'react';

export default function AsyncData({ userId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 1. 创建 AbortController 实例
    const controller = new AbortController();
    
    setLoading(true);
    setError(null);

    fetch(\`/api/user/\${userId}\`, { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error('网络响应异常');
        return res.json();
      })
      .then(result => {
        setData(result);
        setLoading(false);
      })
      .catch(err => {
        // 2. 忽略主动取消产生的 AbortError
        if (err.name !== 'AbortError') {
          setError(err.message);
          setLoading(false);
        }
      });

    // 3. 清理函数：取消未完成的请求
    return () => controller.abort();
  }, [userId]);

  if (loading) return <div>正在加载中...</div>;
  if (error) return <div>请求出错: {error}</div>;
  return <div>用户姓名: {data?.name}</div>;
}`}
    >
      <div className="space-y-4">
        {/* 用户切换按钮组 */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">选择请求用户：</span>
            {[
              { id: 'user_1', name: '用户 1 (正常响应)' },
              { id: 'user_2', name: '用户 2 (正常响应)' },
              { id: 'user_3', name: '用户 3 (模拟 500 报错)' },
            ].map((u) => (
              <button
                key={u.id}
                onClick={() => setSelectedUserId(u.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition ${
                  selectedUserId === u.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {u.name}
              </button>
            ))}
          </div>

          <span className="text-[11px] text-slate-400">
            * 快速来回切换可观察控制台中的 Abort 取消逻辑
          </span>
        </div>

        {/* 结果渲染视窗 */}
        <div className="min-h-[120px] bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-center">
          {loading && (
            <div className="flex flex-col items-center justify-center py-4 text-indigo-600 gap-2">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-xs font-medium">正在发起 Mock 异步网络调用 (1200ms)...</span>
            </div>
          )}

          {error && !loading && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold">
                <XOctagon className="w-4 h-4 text-rose-600" />
                <span>加载失败 (Error Caught)</span>
              </div>
              <p className="text-xs">{error}</p>
              <button
                onClick={() => setSelectedUserId('user_1')}
                className="px-2.5 py-1 bg-rose-600 text-white rounded text-xs font-semibold hover:bg-rose-700 transition"
              >
                切换为正常用户重试
              </button>
            </div>
          )}

          {data && !loading && !error && (
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="font-bold text-xs text-slate-800">{data.name}</span>
                </div>
                <span className="text-xs font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                  {data.email}
                </span>
              </div>
              <p className="text-xs text-slate-600">{data.bio}</p>
            </div>
          )}
        </div>

        {/* 实时调试日志 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="异步请求与 AbortController 取消日志追踪" />
      </div>
    </DemoContainer>
  );
}
