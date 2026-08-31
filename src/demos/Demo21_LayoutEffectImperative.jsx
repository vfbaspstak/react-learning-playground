import React, { useState, useRef, useLayoutEffect, useEffect, forwardRef, useImperativeHandle } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Eye, ShieldAlert, Sparkles, CheckCircle, Flame } from 'lucide-react';

/**
 * 1. 子组件：使用 forwardRef 与 useImperativeHandle 向上暴露可控命令式方法
 */
const CustomEditor = forwardRef(function CustomEditor(props, ref) {
  const [content, setContent] = useState('');
  const innerInputRef = useRef(null);

  // 向父组件定制暴露的 API 句柄（避免暴露整个原始原生 DOM）
  useImperativeHandle(ref, () => ({
    // 暴露清空方法
    clearContent() {
      setContent('');
    },
    // 暴露聚焦并加粗内容方法
    formatAndFocus() {
      if (innerInputRef.current) {
        innerInputRef.current.focus();
      }
      setContent((prev) => `【重点格式化】${prev}`);
    },
    // 暴露获取当前字符长度
    getLength() {
      return content.length;
    },
  }));

  return (
    <div className="p-3 bg-indigo-50/50 border border-indigo-200 rounded-xl space-y-2 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold text-indigo-900">
          📝 封装编辑器子组件 (forwardRef + useImperativeHandle)
        </span>
        <span className="text-[10px] bg-white px-2 py-0.5 rounded border border-indigo-200 text-indigo-700">
          字数: {content.length}
        </span>
      </div>
      <input
        ref={innerInputRef}
        type="text"
        placeholder="子组件内部受控输入..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="w-full px-3 py-1.5 rounded-lg border border-indigo-300 bg-white"
      />
    </div>
  );
});

/**
 * 主演示组件
 */
export default function Demo21_LayoutEffectImperative() {
  const editorRef = useRef(null);
  const [useLayout, setUseLayout] = useState(true);
  const [boxWidth, setBoxWidth] = useState(100);
  const [logs, setLogs] = useState([]);
  const boxElementRef = useRef(null);

  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // 2. useLayoutEffect 解决 DOM 测量与防闪烁
  // useLayoutEffect 会在 DOM 突变后、浏览器绘制（Paint）前同步触发
  useLayoutEffect(() => {
    if (useLayout && boxElementRef.current) {
      const rect = boxElementRef.current.getBoundingClientRect();
      addLog(`📐 [useLayoutEffect] 同步测量完成: DOM 渲染前已就绪 (width: ${rect.width.toFixed(0)}px)，绝无画面闪烁`);
    }
  }, [boxWidth, useLayout]);

  return (
    <DemoContainer
      number={21}
      title="useLayoutEffect 同步测量与 forwardRef 命令暴露"
      category="七、高级架构与路由"
      description="useEffect 是异步并在浏览器完成页面绘制（Paint）后执行的；而 useLayoutEffect 则在 DOM 树更新后、浏览器把像素绘制到屏幕之前同步执行，适用于测量 DOM 尺寸及修改 DOM 避免画面肉眼可见的跳动闪烁。配合 forwardRef + useImperativeHandle，父组件能精准调用子组件的定制化命令方法。"
      tags={['useLayoutEffect', 'forwardRef', 'useImperativeHandle', '防闪烁', 'DOM测量']}
      takeaways={[
        '执行时机：Render -> DOM 变更 -> useLayoutEffect (同步阻塞 Paint) -> 浏览器绘制屏幕 (Paint) -> useEffect (异步)',
        'forwardRef：允许函数组件接收父级传递过来的 ref 引用',
        'useImperativeHandle(ref, createHandle, [deps])：定义暴露给父组件的专属方法集，遵循最小特权设计',
      ]}
      pitfalls={[
        'useLayoutEffect 是同步阻塞执行的，在其内部执行耗时大计算会严重拖慢页面渲染帧率导致掉帧卡顿',
      ]}
      sourceCode={`import React, { useRef, useLayoutEffect, forwardRef, useImperativeHandle } from 'react';

// 1. 子组件向上暴露 API
const CustomInput = forwardRef((props, ref) => {
  const inputRef = useRef();

  useImperativeHandle(ref, () => ({
    focusInput: () => inputRef.current.focus(),
    clear: () => { inputRef.current.value = ''; }
  }));

  return <input ref={inputRef} />;
});

// 2. 父组件使用 useLayoutEffect 测量 DOM
export default function App() {
  const editorRef = useRef();

  useLayoutEffect(() => {
    // 浏览器绘制前同步执行，避免画面抖动
    console.log('DOM 已就绪，准备绘制');
  }, []);

  return (
    <div>
      <CustomInput ref={editorRef} />
      <button onClick={() => editorRef.current.focusInput()}>聚焦</button>
      <button onClick={() => editorRef.current.clear()}>清空</button>
    </div>
  );
}`}
    >
      <div className="space-y-6">
        {/* 区域 1：forwardRef + useImperativeHandle 向上暴露方法 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              1. forwardRef + useImperativeHandle (父调子命令方法)
            </span>
          </div>

          <CustomEditor ref={editorRef} />

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={() => {
                editorRef.current?.formatAndFocus();
                addLog('⚡ 父组件调用: editorRef.current.formatAndFocus()');
              }}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold"
            >
              调用子组件：格式化并聚焦
            </button>
            <button
              onClick={() => {
                editorRef.current?.clearContent();
                addLog('⚡ 父组件调用: editorRef.current.clearContent()');
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
            >
              调用子组件：清空内容
            </button>
            <button
              onClick={() => {
                const len = editorRef.current?.getLength();
                addLog(`⚡ 父组件获取子组件字数: ${len}`);
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
            >
              获取子组件字数
            </button>
          </div>
        </div>

        {/* 区域 2：useLayoutEffect 测量 DOM 尺寸 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-indigo-600" />
              2. useLayoutEffect 布局尺寸同步测量
            </span>
            <button
              onClick={() => setBoxWidth((prev) => (prev >= 300 ? 120 : prev + 60))}
              className="px-2.5 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded text-xs font-semibold"
            >
              调整盒子宽度 (当前: {boxWidth}px)
            </button>
          </div>

          <div
            ref={boxElementRef}
            style={{ width: `${boxWidth}px` }}
            className="p-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-mono font-bold rounded-lg shadow-sm transition-all duration-300 flex items-center justify-center truncate"
          >
            Width = {boxWidth}px
          </div>
        </div>

        {/* 调试日志终端 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="useLayoutEffect 与命令式方法执行日志" />
      </div>
    </DemoContainer>
  );
}
