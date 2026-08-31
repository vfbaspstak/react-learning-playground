import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import { Shield, Lock, UserCheck, Loader2, Sparkles, Box } from 'lucide-react';

/**
 * 1. 基础业务组件：个人资产与机密面板
 */
function SecretDashboard({ user, token }) {
  return (
    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-xs">
      <div className="flex items-center justify-between text-emerald-900 font-bold">
        <span className="flex items-center gap-1.5">
          <UserCheck className="w-4 h-4 text-emerald-600" />
          机密管理后台已鉴权展示
        </span>
        <span className="text-[10px] bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded font-mono">
          Token: {token.slice(0, 8)}...
        </span>
      </div>
      <p className="text-emerald-800">
        欢迎超级管理员 <b>{user.name}</b>！本组件的权限校验由 <code>withAuth()</code> 高阶组件在外层拦截把关。
      </p>
    </div>
  );
}

/**
 * 2. 经典高阶组件 (HOC) 封装：withAuth 权限拦截增强器
 */
function withAuth(WrappedComponent) {
  // 返回一个新包装增强后的组件
  return function AuthenticatedComponent(props) {
    const { isAuthenticated, isLoading, user, ...restProps } = props;

    // 状态 1：加载态拦截
    if (isLoading) {
      return (
        <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center gap-2 text-xs text-indigo-600">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>HOC 拦截器：正在验证用户身份令牌...</span>
        </div>
      );
    }

    // 状态 2：未登录拦截
    if (!isAuthenticated) {
      return (
        <div className="p-5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 space-y-2">
          <div className="flex items-center gap-2 font-bold text-rose-700">
            <Lock className="w-4 h-4 text-rose-600" />
            <span>403 权限被拒绝 (Access Denied)</span>
          </div>
          <p>高阶组件 withAuth 拦截到当前用户尚未登录，阻止渲染内部受保护组件。</p>
        </div>
      );
    }

    // 状态 3：鉴权通过，进行 Props 代理透传并注入额外增强属性
    return (
      <WrappedComponent
        {...restProps}
        user={user}
        token="SEC_JWT_987654321_AUTHENTICATED"
      />
    );
  };
}

// 导出被 HOC 包装后的组件
const ProtectedDashboard = withAuth(SecretDashboard);

/**
 * 知识点 29：高阶组件 (Higher-Order Component) 设计模式
 */
export default function Demo29_HigherOrderComponent() {
  const [isLogin, setIsLogin] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleAuth = () => {
    setLoading(true);
    setTimeout(() => {
      setIsLogin((prev) => !prev);
      setLoading(false);
    }, 600);
  };

  return (
    <DemoContainer
      number={29}
      title="高阶组件 (HOC) 设计模式与属性代理 (Props Proxy)"
      category="六、性能优化与封装"
      description="高阶组件（Higher-Order Component, HOC）是 React 中用于复用组件逻辑的高阶设计模式。其本质是一个纯函数，接收一个组件并返回一个新的增强组件。常用于跨组件权限守卫（withAuth）、加载状态劫持（withLoading）、以及埋点日志注入（withAnalytics）。"
      tags={['高阶组件', 'HOC', '属性代理', '装饰器模式', 'withAuth']}
      takeaways={[
        '定义：const EnhancedComponent = withFeature(WrappedComponent)',
        '属性代理（Props Proxy）：HOC 操作传递给被包裹组件的 Props，可追加、修改或过滤数据',
        '条件渲染与劫持：HOC 可以在渲染 WrappedComponent 之前先行判定登录、权限或加载骨架态',
        '与 Custom Hook 区别：Custom Hook 擅长复用无 UI 的状态和逻辑；HOC 擅长增强并包裹完整的组件渲染结构与生命周期',
      ]}
      pitfalls={[
        '千万不要在组件的 render / 函数体内部动态调用 HOC（如每次渲染都 withAuth(Comp)），这会导致每次生成的组件引用都不一致，造成子树反复彻底卸载与重建！',
      ]}
      sourceCode={`import React from 'react';

// 1. 定义 HOC 权限增强器
function withAuth(WrappedComponent) {
  return function AuthenticatedComponent(props) {
    if (props.isLoading) return <div>鉴权中...</div>;
    if (!props.isLogin) return <div>无权访问，请先登录</div>;

    // 透传 props 并注入 token 增强
    return <WrappedComponent {...props} token="JWT_SECRET" />;
  };
}

// 2. 原始业务组件
function Dashboard({ user, token }) {
  return <div>欢迎 {user.name}！Token: {token}</div>;
}

// 3. 在模块顶层包装导出 (切勿在渲染函数体内包装)
export const ProtectedDashboard = withAuth(Dashboard);`}
    >
      <div className="space-y-4">
        {/* 控制开关 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-600" />
            <span className="font-bold text-xs text-slate-800">
              当前用户登录凭证状态：
              <span className={`ml-1.5 font-bold ${isLogin ? 'text-emerald-600' : 'text-rose-600'}`}>
                {isLogin ? '已登录 (Admin)' : '未登录 (Guest)'}
              </span>
            </span>
          </div>

          <button
            onClick={toggleAuth}
            disabled={loading}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              isLogin
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {loading ? '正在校验...' : isLogin ? '模拟退出登录' : '模拟登录鉴权'}
          </button>
        </div>

        {/* 渲染受 HOC 保护的组件 */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-700">受 withAuth() 保护的增强组件实例：</span>
          <ProtectedDashboard
            isAuthenticated={isLogin}
            isLoading={loading}
            user={{ name: 'Alex' }}
          />
        </div>
      </div>
    </DemoContainer>
  );
}
