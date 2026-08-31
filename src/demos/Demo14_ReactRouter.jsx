import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import {
  MemoryRouter,
  Routes,
  Route,
  Link,
  NavLink,
  Outlet,
  useParams,
  useNavigate,
  useLocation,
  Navigate,
} from 'react-router-dom';
import { Compass, Home, User, Settings, Lock, ArrowRight, ShieldCheck } from 'lucide-react';

// ==================== 1. 模拟子页面组件 ====================
function RouterHome() {
  return (
    <div className="p-4 bg-white rounded-lg border border-slate-200 space-y-2">
      <h4 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
        <Home className="w-4 h-4 text-indigo-600" />
        首页概览 (Route: "/")
      </h4>
      <p className="text-xs text-slate-600">
        欢迎使用 React Router 7 / 6 体系！支持声明式路由、嵌套路由与路由守卫。
      </p>
    </div>
  );
}

// 嵌套父路由布局
function DashboardLayout() {
  return (
    <div className="p-4 bg-indigo-50/40 rounded-xl border border-indigo-200 space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-indigo-100">
        <span className="text-xs font-bold text-indigo-900">
          🏢 仪表盘布局 (Route: "/dashboard", 包含 &lt;Outlet /&gt;)
        </span>
        <div className="flex gap-2">
          <NavLink
            to="/dashboard/profile"
            className={({ isActive }) =>
              `text-xs px-2.5 py-1 rounded-md font-semibold transition ${
                isActive ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'
              }`
            }
          >
            个人资料
          </NavLink>
          <NavLink
            to="/dashboard/settings"
            className={({ isActive }) =>
              `text-xs px-2.5 py-1 rounded-md font-semibold transition ${
                isActive ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'
              }`
            }
          >
            系统设置
          </NavLink>
        </div>
      </div>
      {/* 嵌套子路由渲染插槽 */}
      <Outlet />
    </div>
  );
}

// 动态参数组件 (:userId)
function UserDetail() {
  const { userId } = useParams();
  const navigate = useNavigate();

  return (
    <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-2">
      <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1">
        <User className="w-3.5 h-3.5 text-indigo-600" />
        用户详情页 (动态参数 :userId = <code className="text-indigo-600 font-mono">{userId}</code>)
      </h5>
      <p className="text-xs text-slate-500">通过 useParams() 钩子实时读取 URL 中的动态路径参数。</p>
      <button
        onClick={() => navigate('/dashboard')}
        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-medium"
      >
        ← useNavigate 返回仪表盘
      </button>
    </div>
  );
}

// 受保护的管理员页面 (路由守卫)
function ProtectedAdmin({ isAuthed }) {
  if (!isAuthed) {
    // 路由拦截：未登录则重定向
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
      <h5 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        🛡️ 权限控制台 (Route: "/admin" - 守卫已通过)
      </h5>
      <p className="text-xs text-emerald-800">您已通过鉴权拦截，拥有超级权限！</p>
    </div>
  );
}

function LoginPage({ onLogin }) {
  const navigate = useNavigate();

  return (
    <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
      <h5 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
        <Lock className="w-4 h-4 text-amber-600" />
        登录页面 (Route: "/login" - 被路由守卫重定向至此)
      </h5>
      <button
        onClick={() => {
          onLogin();
          navigate('/admin');
        }}
        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-semibold"
      >
        点击完成登录并跳转到 Admin
      </button>
    </div>
  );
}

/**
 * 演示容器内部的路由沙箱
 */
function RouterSandbox() {
  const [isAuthed, setIsAuthed] = useState(false);
  const location = useLocation();

  return (
    <div className="space-y-4">
      {/* 顶部模拟导航栏 */}
      <div className="bg-slate-900 text-slate-200 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 font-mono">
          <Compass className="w-4 h-4 text-indigo-400" />
          <span className="text-slate-400">URL 路径:</span>
          <span className="text-emerald-400 font-bold bg-slate-800 px-2 py-0.5 rounded">
            {location.pathname}
          </span>
        </div>

        <nav className="flex items-center gap-2">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `px-2.5 py-1 rounded transition ${isActive ? 'bg-indigo-600 text-white font-bold' : 'hover:bg-slate-800 text-slate-300'}`
            }
          >
            首页
          </NavLink>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `px-2.5 py-1 rounded transition ${isActive ? 'bg-indigo-600 text-white font-bold' : 'hover:bg-slate-800 text-slate-300'}`
            }
          >
            嵌套仪表盘
          </NavLink>
          <NavLink
            to="/user/8899"
            className={({ isActive }) =>
              `px-2.5 py-1 rounded transition ${isActive ? 'bg-indigo-600 text-white font-bold' : 'hover:bg-slate-800 text-slate-300'}`
            }
          >
            动态参数 (/user/8899)
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `px-2.5 py-1 rounded transition ${isActive ? 'bg-indigo-600 text-white font-bold' : 'hover:bg-slate-800 text-slate-300'}`
            }
          >
            权限守卫 (/admin)
          </NavLink>
        </nav>
      </div>

      {/* 路由匹配与渲染区 */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl min-h-[140px]">
        <Routes>
          <Route path="/" element={<RouterHome />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<div className="p-3 bg-white rounded text-xs text-slate-600">欢迎来到仪表盘默认首页 (Index Route)</div>} />
            <Route path="profile" element={<div className="p-3 bg-white rounded text-xs text-slate-600">个人资料子页面 (/dashboard/profile)</div>} />
            <Route path="settings" element={<div className="p-3 bg-white rounded text-xs text-slate-600">系统偏好设置子页面 (/dashboard/settings)</div>} />
          </Route>
          <Route path="/user/:userId" element={<UserDetail />} />
          <Route path="/admin" element={<ProtectedAdmin isAuthed={isAuthed} />} />
          <Route path="/login" element={<LoginPage onLogin={() => setIsAuthed(true)} />} />
        </Routes>
      </div>
    </div>
  );
}

/**
 * 主导出组件
 */
export default function Demo14_ReactRouter() {
  return (
    <DemoContainer
      number={14}
      title="React Router 路由体系与权限守卫"
      category="七、高级架构与路由"
      description="React Router 是现代 React 单页应用（SPA）的事实标准路由库。本例涵盖 Routes、Route、Link/NavLink 激活态、嵌套路由 Outlet、动态参数 :id 解析（useParams）、编程式导航 useNavigate 与 Navigate 鉴权拦截守卫。"
      tags={['React Router', '嵌套路由', 'useParams', 'useNavigate', '路由守卫']}
      takeaways={[
        '使用 <BrowserRouter> 或 <MemoryRouter> 包裹应用根节点',
        '嵌套路由：父级 Route 渲染 <Outlet /> 作为子路由组件的占位插槽',
        '动态路由参数：通过 path="/user/:id" 定义，在组件中用 const { id } = useParams() 提取',
        '编程式导航：const navigate = useNavigate(); navigate("/path", { replace: true })',
        '路由守卫：在渲染前检查权限状态，未通过则 return <Navigate to="/login" replace /> 进行拦截',
      ]}
      pitfalls={[
        '嵌套路由在父组件中如果遗漏了 <Outlet />，子路由将无法被渲染出来',
        'NavLink 默认提供 isActive 参数，可方便地为当前激活路由添加高亮高阶样式',
      ]}
      sourceCode={`import React from 'react';
import { BrowserRouter, Routes, Route, Link, Outlet, useParams, useNavigate, Navigate } from 'react-router-dom';

// 1. 嵌套路由父级组件
function Layout() {
  return (
    <div>
      <nav><Link to="/">首页</Link> | <Link to="/users/100">用户</Link></nav>
      {/* 嵌套子路由占位 */}
      <Outlet />
    </div>
  );
}

// 2. 获取动态路径参数
function UserPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  return (
    <div>
      <h3>用户 ID: {id}</h3>
      <button onClick={() => navigate('/')}>返回首页</button>
    </div>
  );
}

// 3. 路由守卫高阶组件
function PrivateRoute({ isAuth, children }) {
  return isAuth ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route path="users/:id" element={<UserPage />} />
          <Route path="admin" element={<PrivateRoute isAuth={false}><Admin /></PrivateRoute>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}`}
    >
      <MemoryRouter initialEntries={['/']}>
        <RouterSandbox />
      </MemoryRouter>
    </DemoContainer>
  );
}
