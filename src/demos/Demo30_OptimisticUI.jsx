import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Heart, Send, AlertTriangle, RotateCcw, CheckCircle2, Loader2, Sparkles } from 'lucide-react';

/**
 * 模拟向服务端发送点赞请求（支持模拟网络延迟与失败率）
 */
function apiLikePost(shouldFail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error('网络请求超时 (504 Gateway Timeout) - 服务器未成功处理'));
      } else {
        resolve({ success: true, timestamp: Date.now() });
      }
    }, 1200);
  });
}

/**
 * 知识点 30：乐观更新 (Optimistic UI) 与失败自动回滚
 */
export default function Demo30_OptimisticUI() {
  // 服务端真实确认状态
  const [serverState, setServerState] = useState({ likes: 42, isLiked: false });
  // 前端即时乐观呈现状态
  const [optimisticState, setOptimisticState] = useState({ likes: 42, isLiked: false });
  const [isPending, setIsPending] = useState(false);
  const [simulateError, setSimulateError] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // 触发乐观更新
  const handleToggleLike = async () => {
    if (isPending) return;

    // 1. 记录发起操作前的旧快照（用于失败回滚）
    const previousSnapshot = { ...serverState };

    // 2. ⚡ 立即在客户端瞬间更新 UI（0ms 响应延迟）
    const nextIsLiked = !optimisticState.isLiked;
    const nextLikes = nextIsLiked ? optimisticState.likes + 1 : optimisticState.likes - 1;
    
    setOptimisticState({ likes: nextLikes, isLiked: nextIsLiked });
    setIsPending(true);
    addLog(`✨ [乐观更新 0ms] 客户端立即呈现为: ${nextIsLiked ? '已点赞' : '已取消'} (Likes: ${nextLikes})`);

    // 3. 后台发起真实异步网络请求
    try {
      addLog(`🌐 后台异步调用 API 中 (耗时 1200ms)...`);
      await apiLikePost(simulateError);

      // 请求成功：同步更新服务端真实确认状态
      setServerState({ likes: nextLikes, isLiked: nextIsLiked });
      setIsPending(false);
      addLog(`✅ 服务端确认成功：状态已持久化同步！`);
    } catch (err) {
      // 请求失败：🚨 执行自动回滚 (Rollback) 到操作前快照！
      setOptimisticState(previousSnapshot);
      setIsPending(false);
      addLog(`❌ 服务端响应失败: ${err.message} ➔ 🔄 已自动回滚 UI 至旧快照状态！`);
    }
  };

  return (
    <DemoContainer
      number={30}
      title="乐观更新 (Optimistic UI) 与异步失败自动回滚"
      category="七、高级架构与路由"
      description="乐观更新（Optimistic Updates）是现代顶级 Web 应用（如 Twitter/GitHub 点赞、即时聊天）的核心体验标准。在用户触发交互后，客户端不再等待 1-2 秒的网络请求响应，而是假设请求必然成功并立即（0ms）刷新 UI，后台在异步请求失败时平滑执行状态自动回滚（Rollback）与错误提示。"
      tags={['乐观更新', 'Optimistic UI', '状态回滚', '用户体验', '即时响应']}
      takeaways={[
        '核心三部曲：1. 保存当前状态快照 Snapshot；2. 客户端立即乐观设为目标新状态；3. 失败时将 State 回退为先前快照',
        '极佳的交互感知：消除用户等待转圈的焦虑感，使应用体验达到如同桌面端原生应用的丝滑流畅',
        'React 19 进一步引入了官方原生 Hook useOptimistic() 来简化这一心智模型',
      ]}
      pitfalls={[
        '一定要保留发起请求那一刻的精确 Snapshot 快照，否则若用户快速并发点击多次，容易回滚到错误的历史数据',
      ]}
      sourceCode={`import React, { useState } from 'react';

export default function OptimisticLike() {
  const [likes, setLikes] = useState(10);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = async () => {
    // 1. 备份快照
    const prevLikes = likes;
    const prevIsLiked = isLiked;

    // 2. ⚡ 立即乐观更新 UI
    setLikes(prev => prev + 1);
    setIsLiked(true);

    try {
      // 3. 发送真实后端请求
      await api.likePost();
    } catch (error) {
      // 4. 失败自动回滚！
      setLikes(prevLikes);
      setIsLiked(prevIsLiked);
      alert('点赞失败，已恢复状态');
    }
  };

  return <button onClick={handleLike}>❤️ {likes}</button>;
}`}
    >
      <div className="space-y-4">
        {/* 控制配置栏 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span className="font-bold text-xs text-slate-800">网络环境模拟配置：</span>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <input
              type="checkbox"
              checked={simulateError}
              onChange={(e) => setSimulateError(e.target.checked)}
              className="rounded accent-rose-600"
            />
            <span className={simulateError ? 'text-rose-600 font-bold' : ''}>
              模拟网络异常报错 (504 Timeout) ➔ 观察自动回滚
            </span>
          </label>
        </div>

        {/* 实战点赞交互卡片 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="font-bold text-xs text-slate-800">React 现代化前端工程架构全解析</h4>
              <span className="text-[11px] text-slate-400">点击下方爱心按钮体验 0ms 乐观响应</span>
            </div>
            {isPending && (
              <span className="flex items-center gap-1 text-[11px] text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full font-medium animate-pulse">
                <Loader2 className="w-3 h-3 animate-spin" />
                后台静默提交中...
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleLike}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all transform active:scale-95 ${
                optimisticState.isLiked
                  ? 'bg-rose-500 text-white shadow-sm shadow-rose-200 hover:bg-rose-600'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Heart className={`w-4 h-4 ${optimisticState.isLiked ? 'fill-white' : ''}`} />
              <span>{optimisticState.isLiked ? '已点赞' : '点赞'}</span>
              <span className="bg-white/20 px-1.5 py-0.5 rounded font-mono">
                {optimisticState.likes}
              </span>
            </button>

            <span className="text-[11px] text-slate-400">
              * 无论网络是慢速还是发生错误，界面都将瞬间点亮，并在失败时静默恢复
            </span>
          </div>
        </div>

        {/* 调试日志控制台 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="乐观更新即时响应与回滚链路捕获" />
      </div>
    </DemoContainer>
  );
}
