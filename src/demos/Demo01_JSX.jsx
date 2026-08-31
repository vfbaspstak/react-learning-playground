import React, { useState, Fragment } from 'react';
import DemoContainer from '../components/DemoContainer';

/**
 * 知识点 1：JSX 语法、表达式、注释、JSX 属性、Fragment、JSX 嵌套规则
 */
export default function Demo01_JSX() {
  // 1. 定义动态表达式数据
  const [userName, setUserName] = useState('React 学习者');
  const [score, setScore] = useState(88);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // 2. 数据对象与数组
  const user = {
    role: 'VIP 学员',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60',
  };

  const skills = ['组件化', '虚拟 DOM', '单向数据流', 'Hooks 生态'];

  // 3. 计算属性或辅助函数
  const getScoreStatus = (val) => {
    if (val >= 90) return { text: '优秀 (A)', color: 'text-emerald-600 bg-emerald-50' };
    if (val >= 60) return { text: '及格 (B)', color: 'text-blue-600 bg-blue-50' };
    return { text: '需加油 (C)', color: 'text-rose-600 bg-rose-50' };
  };

  const status = getScoreStatus(score);

  return (
    <DemoContainer
      number={1}
      title="JSX 语法与嵌套规则全解"
      category="一、基础核心语法"
      description="JSX 是 JavaScript XML 的语法糖，允许在 JS 中书写类 HTML 标记。Babel 会将其编译为 React.createElement() 调用。本例展示插值表达式、内联样式对象、className 规范、Fragment 简写与嵌套规则。"
      tags={['JSX', 'Fragment', '表达式', '语法规范']}
      takeaways={[
        '必须拥有单一根节点（或使用 <Fragment> / <> 包裹以避免多余 DOM）',
        'JSX 中使用 {} 嵌入任意 JavaScript 表达式（变量、三元运算、函数调用等）',
        'class 属性必须写作 className，for 属性写作 htmlFor',
        'style 接收一个驼峰命名的 JS 对象，例如 style={{ backgroundColor: "red", fontSize: 16 }}',
        'JSX 中的注释使用 {/* 注释内容 */}',
        '布尔值 (true/false)、null、undefined 不会被渲染到页面上',
      ]}
      pitfalls={[
        '在 JSX 中直接渲染对象（如 <div>{user}</div>）会直接抛出运行时错误，对象必须提取属性',
        'class 是 JS 关键字，在 JSX 必须写 className，否则控制台会报错警告',
        'JSX 标签必须闭合，如 <img />、<input /> 等单标签不能遗漏结尾斜杠',
      ]}
      sourceCode={`// 1. 动态表达式与样式绑定
import React, { useState, Fragment } from 'react';

export default function JSXDemo() {
  const [name, setName] = useState('React 开发者');
  const [score, setScore] = useState(88);
  const [isDark, setIsDark] = useState(false);

  // 必须返回单一根节点，此处演示 Fragment <>...</> 占位
  return (
    <Fragment>
      {/* 1. JSX 中的注释写法 */}
      <div className={isDark ? 'bg-slate-900 text-white p-4 rounded-xl' : 'bg-white text-slate-900 p-4 rounded-xl'}>
        {/* 2. 插值表达式：显示变量 */}
        <h3>你好，{name}！</h3>
        
        {/* 3. 内联样式对象（驼峰命名法） */}
        <p style={{ marginTop: '8px', fontSize: '14px', color: isDark ? '#94a3b8' : '#64748b' }}>
          JSX 属性值使用双花括号传递对象
        </p>

        {/* 4. 运算表达式与三元判断 */}
        <div className="mt-3">
          <span>考试积分：{score} 分 —— </span>
          <strong className={score >= 60 ? 'text-emerald-500' : 'text-rose-500'}>
            {score >= 60 ? '已通过考核' : '未及格'}
          </strong>
        </div>

        {/* 5. 数组循环渲染（需要唯一 key） */}
        <ul className="mt-3 list-disc pl-5">
          {['组件化', '虚拟 DOM', 'Hooks'].map((skill, index) => (
            <li key={index}>{skill}</li>
          ))}
        </ul>
      </div>
    </Fragment>
  );
}`}
    >
      <div className={`p-5 rounded-xl border transition-all ${isDarkMode ? 'bg-slate-900 text-slate-100 border-slate-700' : 'bg-white text-slate-800 border-slate-200'}`}>
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 mb-4">
          <div className="flex items-center gap-3">
            <img
              src={user.avatar}
              alt="Avatar"
              className="w-11 h-11 rounded-full object-cover border-2 border-indigo-500"
            />
            <div>
              {/* JSX 表达式嵌入变量与字符串连接 */}
              <div className="flex items-center gap-2">
                <span className="font-bold text-base">{userName}</span>
                <span className="text-xs px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 font-medium">
                  {user.role}
                </span>
              </div>
              {/* style 接收 JS 对象 */}
              <p style={{ fontSize: '12px', marginTop: '2px', opacity: 0.8 }}>
                当前时间戳：{new Date().toLocaleTimeString()}
              </p>
            </div>
          </div>

          {/* 切换主题属性 */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              isDarkMode
                ? 'bg-slate-800 text-amber-300 border-slate-700 hover:bg-slate-700'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
            }`}
          >
            {isDarkMode ? '☀️ 切换浅色背景' : '🌙 切换深色背景'}
          </button>
        </div>

        {/* 表单互动与表达式演示 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">修改学员姓名（动态绑定）：</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="请输入姓名"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">调整积分（当前：{score}）：</label>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="100"
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <span className={`text-xs font-bold px-2 py-1 rounded whitespace-nowrap ${status.color}`}>
                {status.text}
              </span>
            </div>
          </div>
        </div>

        {/* 数组 map 渲染与 Fragment */}
        <div className="mt-5 pt-4 border-t border-slate-200/60">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            技能掌握清单（Fragment 与 Map 遍历）
          </h4>
          <div className="flex flex-wrap gap-2">
            {skills.map((item, idx) => (
              <Fragment key={item}>
                {/* 使用 Fragment 保证无多余 div */}
                <span className="text-xs px-2.5 py-1 rounded-md bg-indigo-50/80 text-indigo-700 border border-indigo-100 font-medium">
                  {idx + 1}. {item}
                </span>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </DemoContainer>
  );
}
