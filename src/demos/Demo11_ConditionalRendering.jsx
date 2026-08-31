import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import { CheckCircle2, XCircle, AlertCircle, HelpCircle } from 'lucide-react';

/**
 * 知识点 11：条件渲染：三元、&&、元素变量、Switch/映射表
 */
export default function Demo11_ConditionalRendering() {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [unreadCount, setUnreadCount] = useState(3);
  const [userRole, setUserRole] = useState('editor'); // 'admin' | 'editor' | 'guest'
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error' | 'idle'

  // 1. 模式 3：使用「元素变量」进行分支计算
  let statusBanner = null;
  if (status === 'loading') {
    statusBanner = (
      <div className="p-3 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-xs flex items-center gap-2">
        <span className="animate-spin inline-block w-3.5 h-3.5 border-2 border-amber-600 border-t-transparent rounded-full" />
        正在加载数据，请稍候...
      </div>
    );
  } else if (status === 'success') {
    statusBanner = (
      <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs flex items-center gap-2">
        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
        数据加载成功！一切正常。
      </div>
    );
  } else if (status === 'error') {
    statusBanner = (
      <div className="p-3 bg-rose-50 text-rose-800 border border-rose-200 rounded-lg text-xs flex items-center gap-2">
        <XCircle className="w-4 h-4 text-rose-600" />
        请求遇到错误，请检查网络或重试。
      </div>
    );
  }

  // 2. 模式 4：使用「对象映射表」实现优雅的策略分发
  const rolePermissions = {
    admin: <span className="text-purple-700 bg-purple-100 font-bold px-2 py-0.5 rounded">👑 超级管理员权限：可读、可写、可删</span>,
    editor: <span className="text-blue-700 bg-blue-100 font-bold px-2 py-0.5 rounded">✏️ 内容编辑权限：可读、可编辑</span>,
    guest: <span className="text-slate-600 bg-slate-100 font-bold px-2 py-0.5 rounded">👀 访客权限：仅支持只读浏览</span>,
  };

  return (
    <DemoContainer
      number={11}
      title="条件渲染的 4 种经典模式与避坑"
      category="二、渲染与控制流"
      description="在 React 中，条件渲染完全使用 JavaScript 原生语法（if、三元、&&、映射表）来控制组件树的输出。不同的场景选用合适的模式能够极大提升代码可读性与健壮性。"
      tags={['条件渲染', '三元表达式', '逻辑与(&&)', '元素变量', '对象映射表']}
      takeaways={[
        '模式 1：三元运算符 condition ? <A/> : <B/>，用于二选一渲染',
        '模式 2：逻辑与 && 运算符 condition && <A/>，用于有则渲染、无则隐藏',
        '模式 3：元素变量 if/else 语句，在 return 前将 JSX 赋值给 let 变量',
        '模式 4：对象映射策略表 { admin: <Admin/> }[role]，适用于多状态枚举切换',
      ]}
      pitfalls={[
        '【重大避坑】使用 && 时，如果左侧表达式结果为数字 0（例如 count && <Badge/> 且 count 为 0），页面会直接渲染出数字 "0"！正确做法是强制转换为布尔值：Boolean(count) && <Badge/> 或 count > 0 && <Badge/>',
      ]}
      sourceCode={`import React, { useState } from 'react';

export default function ConditionDemo() {
  const [isLogin, setIsLogin] = useState(true);
  const [count, setCount] = useState(0);
  const [role, setRole] = useState('editor');

  // 模式 3: 元素变量
  let banner;
  if (isLogin) {
    banner = <div>欢迎回来，VIP 开发者！</div>;
  } else {
    banner = <div>请先点击登录</div>;
  }

  return (
    <div>
      {/* 模式 1: 三元运算符 */}
      <button onClick={() => setIsLogin(!isLogin)}>
        {isLogin ? '退出登录' : '立即登录'}
      </button>

      {/* 模式 2: 逻辑与 && (防数字 0 陷阱) */}
      {count > 0 && <span>未读消息: {count} 条</span>}

      {/* 渲染元素变量 */}
      {banner}

      {/* 模式 4: 对象映射表 */}
      <div>
        {{
          admin: <p>超级管理员控制台</p>,
          editor: <p>编辑工作台</p>,
        }[role] || <p>普通访客</p>}
      </div>
    </div>
  );
}`}
    >
      <div className="space-y-4">
        {/* 模式 1 & 模式 2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
            <h4 className="text-xs font-bold text-slate-800">1. 三元运算符 (二选一)</h4>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600">
                当前鉴权状态：{isLoggedIn ? <b className="text-emerald-600">已登录</b> : <b className="text-rose-600">未登录</b>}
              </span>
              <button
                onClick={() => setIsLoggedIn((v) => !v)}
                className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold transition"
              >
                {isLoggedIn ? '退出登录' : '一键登录'}
              </button>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
            <h4 className="text-xs font-bold text-slate-800">2. 逻辑与 && 运算符 (含 0 陷阱演示)</h4>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setUnreadCount((c) => Math.max(0, c - 1))}
                  className="px-2 py-0.5 bg-slate-100 rounded text-xs"
                >
                  -1
                </button>
                <span className="text-xs font-mono font-bold">数量: {unreadCount}</span>
                <button
                  onClick={() => setUnreadCount((c) => c + 1)}
                  className="px-2 py-0.5 bg-slate-100 rounded text-xs"
                >
                  +1
                </button>
              </div>

              {/* 安全的布尔转换 */}
              {unreadCount > 0 && (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-500 text-white font-bold animate-bounce">
                  🔔 {unreadCount} 条新未读
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 模式 3: 元素变量 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h4 className="text-xs font-bold text-slate-800">3. 元素变量 (if/else 结构分支)</h4>
            <div className="flex items-center gap-1.5">
              {['loading', 'success', 'error'].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`px-2 py-0.5 rounded text-xs font-semibold capitalize ${
                    status === s ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          {statusBanner}
        </div>

        {/* 模式 4: 对象映射表 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h4 className="text-xs font-bold text-slate-800">4. 对象映射表 (Dictionary / Strategy Pattern)</h4>
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
              className="text-xs px-2 py-1 border border-slate-300 rounded-md bg-white font-medium"
            >
              <option value="admin">Admin 超级管理员</option>
              <option value="editor">Editor 编辑</option>
              <option value="guest">Guest 访客</option>
            </select>
          </div>
          <div className="text-xs flex items-center gap-2">
            <span>匹配到的权限视图：</span>
            {rolePermissions[userRole] || <span>未知权限</span>}
          </div>
        </div>
      </div>
    </DemoContainer>
  );
}
