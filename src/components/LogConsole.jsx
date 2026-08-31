import React from 'react';
import { Terminal, Trash2 } from 'lucide-react';

/**
 * 实时调试日志终端组件
 * 用于直观展示组件生命周期、事件触发、Re-render 过程等动态状态
 */
export default function LogConsole({ logs = [], onClear, title = '运行实时日志 / Console Output' }) {
  return (
    <div className="mt-4 bg-slate-900 text-slate-200 rounded-xl overflow-hidden border border-slate-800 text-xs font-mono">
      <div className="flex items-center justify-between px-3.5 py-2 bg-slate-950 border-b border-slate-800 text-slate-400">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-semibold text-slate-300">{title}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
            {logs.length} 条记录
          </span>
        </div>
        {onClear && (
          <button
            onClick={onClear}
            className="flex items-center gap-1 text-[11px] hover:text-slate-200 transition-colors text-slate-400"
          >
            <Trash2 className="w-3 h-3" />
            清空日志
          </button>
        )}
      </div>

      <div className="p-3 max-h-40 overflow-y-auto space-y-1.5 scrollbar-thin">
        {logs.length === 0 ? (
          <p className="text-slate-500 italic">暂无日志输出，请与上方组件进行交互...</p>
        ) : (
          logs.map((log, index) => {
            const isError = typeof log === 'string' && (log.includes('error') || log.includes('失败') || log.includes('卸载'));
            const isWarn = typeof log === 'string' && (log.includes('warn') || log.includes('警告') || log.includes('Re-render'));
            const isSuccess = typeof log === 'string' && (log.includes('成功') || log.includes('挂载') || log.includes('Done'));

            let colorClass = 'text-slate-300';
            if (isError) colorClass = 'text-rose-400 font-medium';
            else if (isWarn) colorClass = 'text-amber-400';
            else if (isSuccess) colorClass = 'text-emerald-400 font-medium';

            return (
              <div key={index} className={`flex items-start gap-2 ${colorClass}`}>
                <span className="text-slate-600 select-none">[{index + 1}]</span>
                <span className="break-all">{log}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
