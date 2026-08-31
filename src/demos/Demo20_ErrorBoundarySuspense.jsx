import React, { useState, Suspense, lazy, Component } from 'react';
import DemoContainer from '../components/DemoContainer';
import { AlertOctagon, RotateCcw, Sparkles, Loader } from 'lucide-react';

/**
 * 1. 标准 Error Boundary 类组件
 * （React 目前必须使用 Class 组件实现 getDerivedStateFromError / componentDidCatch）
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // 更新 state 使下一次渲染能够显示降级后的 UI
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary 捕获到子组件崩溃:', error, errorInfo);
  }

  resetError = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-rose-50 border-2 border-rose-300 rounded-xl space-y-2 text-xs text-rose-900">
          <div className="flex items-center gap-2 font-bold text-rose-800">
            <AlertOctagon className="w-4 h-4 text-rose-600" />
            <span>💥 Error Boundary 已捕获局部组件运行时崩溃！</span>
          </div>
          <p className="font-mono bg-rose-100/70 p-2 rounded text-rose-800">
            {this.state.error?.message || '组件内部发生未知异常'}
          </p>
          <button
            onClick={this.resetError}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-md transition flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            重置并恢复组件
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * 会故意抛出异常的危险子组件
 */
function BuggyComponent() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    // 模拟 JavaScript 运行时未捕获异常
    throw new Error('Uncaught TypeError: 模拟读取未定义的属性引发致命崩溃！');
  }

  return (
    <div className="p-4 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs">
      <div>
        <h5 className="font-bold text-slate-800">正常受监控子组件</h5>
        <span className="text-slate-500">点击右侧按钮将在此组件内部故意触发 throw Error</span>
      </div>
      <button
        onClick={() => setShouldCrash(true)}
        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold transition"
      >
        💥 触发崩溃
      </button>
    </div>
  );
}

/**
 * 2. 模拟 React.lazy 异步懒加载组件
 */
function simulateLazyComponent() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        default: function HeavyChartModule() {
          return (
            <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-indigo-900">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>🎉 异步懒加载组件 (Lazy Loaded Component) 加载成功！</span>
              </div>
              <p className="text-indigo-800">
                该代码块已按需从模拟异步 Chunk 中动态加载，大幅减轻了初始 JS Bundle 体积。
              </p>
            </div>
          );
        },
      });
    }, 1200);
  });
}

const LazyChart = lazy(simulateLazyComponent);

/**
 * 主演示组件
 */
export default function Demo20_ErrorBoundarySuspense() {
  const [loadLazy, setLoadLazy] = useState(false);

  return (
    <DemoContainer
      number={20}
      title="错误边界 (Error Boundary) 与 Suspense 懒加载"
      category="七、高级架构与路由"
      description="在大型 React 项目中，单一组件抛出的未捕获异常不应导致整个网页白屏崩溃。错误边界（Error Boundary）能够优雅捕获子树错误并降级渲染兜底 UI。结合 React.lazy 与 Suspense，可实现极致的代码按需分割与优雅加载骨架屏。"
      tags={['错误边界', 'ErrorBoundary', 'React.lazy', 'Suspense', '白屏防护']}
      takeaways={[
        '错误边界是实现了 getDerivedStateFromError 或 componentDidCatch 的 Class 组件',
        '能够捕获渲染期间、生命周期方法和构造函数中的错误',
        '不能捕获：事件处理器内部的错误（需用 try/catch）、异步请求中的错误或服务端渲染中的错误',
        'React.lazy 接受一个返回 Promise (import()) 的函数，必须配合 <Suspense fallback={<Loading/>}> 使用',
      ]}
      pitfalls={[
        'React 官方目前仅支持 Class 组件作为 Error Boundary，尚未提供等价的 useErrorBoundary Hook',
      ]}
      sourceCode={`import React, { Component, Suspense, lazy } from 'react';

// 1. 定义错误边界 Class
class ErrorBoundary extends Component {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.log('Log error:', error);
  }
  render() {
    if (this.state.hasError) return <h3>出错了，这是降级兜底 UI</h3>;
    return this.props.children;
  }
}

// 2. 使用 React.lazy 动态导入
const LazyPanel = lazy(() => import('./HeavyPanel'));

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<div>模块按需加载中...</div>}>
        <LazyPanel />
      </Suspense>
    </ErrorBoundary>
  );
}`}
    >
      <div className="space-y-6">
        {/* 区域 1：错误边界测试 */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-800">
            1. 错误边界 (Error Boundary) 局部容灾测试
          </h4>
          <ErrorBoundary>
            <BuggyComponent />
          </ErrorBoundary>
        </div>

        {/* 区域 2：Suspense 与 React.lazy 懒加载 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h4 className="text-xs font-bold text-slate-800">
              2. React.lazy 代码拆分与 Suspense 占位
            </h4>
            <button
              onClick={() => setLoadLazy((v) => !v)}
              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition"
            >
              {loadLazy ? '卸载懒加载组件' : '按需加载异步组件 (Lazy Load)'}
            </button>
          </div>

          {loadLazy ? (
            <Suspense
              fallback={
                <div className="p-6 bg-slate-50 border border-dashed border-slate-300 rounded-xl flex items-center justify-center gap-2 text-xs text-indigo-600">
                  <Loader className="w-4 h-4 animate-spin" />
                  <span>正在动态分包下载 Chunk 模块代码...</span>
                </div>
              }
            >
              <LazyChart />
            </Suspense>
          ) : (
            <p className="text-xs text-slate-400 italic">尚未加载异步模块，点击右上角按钮触发按需加载...</p>
          )}
        </div>
      </div>
    </DemoContainer>
  );
}
