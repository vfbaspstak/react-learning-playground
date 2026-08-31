import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import { CheckSquare, ListChecks, Radio, Send, RotateCcw } from 'lucide-react';

/**
 * 知识点 18：表单：多选框、单选框、下拉框
 */
export default function Demo18_FormElements() {
  // 综合表单状态
  const initialFormData = {
    username: 'React爱好者',
    gender: 'male', // radio
    experience: 'intermediate', // select
    skills: ['react', 'tailwind'], // multi checkbox
    subscribeNewsletter: true, // single checkbox
    remarks: '希望能深入理解 React 内部架构与 Fiber 原理。',
  };

  const [formData, setFormData] = useState(initialFormData);
  const [submittedData, setSubmittedData] = useState(null);

  // 1. 通用 onChange 处理函数（利用 e.target.name 与 e.target.type 动态绑定）
  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // 2. 多选框数组切换
  const handleSkillToggle = (skillKey) => {
    setFormData((prev) => {
      const exists = prev.skills.includes(skillKey);
      return {
        ...prev,
        skills: exists ? prev.skills.filter((s) => s !== skillKey) : [...prev.skills, skillKey],
      };
    });
  };

  // 3. 表单提交与重置
  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmittedData(formData);
  };

  const handleReset = () => {
    setFormData(initialFormData);
    setSubmittedData(null);
  };

  return (
    <DemoContainer
      number={18}
      title="全能表单控件开发 (Radio / Checkbox / Select)"
      category="三、事件与表单交互"
      description="在 React 受控组件表单中，每个输入字段的变更都绑定到 State。对于单选框（Radio）、多选框（Checkbox 数组/布尔值）和下拉菜单（Select），我们通过统一的 onChange 事件处理器或者精确的辅助函数实现全状态闭环掌控。"
      tags={['表单处理', 'Checkbox', 'Radio', 'Select', '多字段动态绑定']}
      takeaways={[
        '单选框 Radio：依靠 checked={gender === "male"} 和 value="male" 实现互斥受控',
        '复选框 Checkbox (布尔)：依靠 checked={isAgree} 与 e.target.checked 同步',
        '复选框 Checkbox (多选数组)：维护 string[] 状态，点击时判断 includes() 执行添加或 filter 删除',
        '下拉菜单 Select：在 <select value={state}> 节点绑定 value，无需给 <option> 单独设 selected',
      ]}
      pitfalls={[
        'React 中的下拉框 <select> 必须把 value 设在 select 标签上，而不要在 option 标签上加 selected 属性',
      ]}
      sourceCode={`import React, { useState } from 'react';

export default function FormDemo() {
  const [form, setForm] = useState({
    name: '',
    role: 'dev',
    agree: false,
    hobbies: ['coding']
  });

  // 单选/下拉/输入通用处理
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); console.log(form); }}>
      <input name="name" value={form.name} onChange={handleChange} />
      
      {/* 单选框 Radio */}
      <input type="radio" name="role" value="dev" checked={form.role === 'dev'} onChange={handleChange} /> 开发
      <input type="radio" name="role" value="pm" checked={form.role === 'pm'} onChange={handleChange} /> 产品

      {/* 下拉框 Select */}
      <select name="role" value={form.role} onChange={handleChange}>
        <option value="dev">前端工程师</option>
        <option value="pm">产品经理</option>
      </select>

      {/* 单个复选框 Checkbox */}
      <input type="checkbox" name="agree" checked={form.agree} onChange={handleChange} /> 同意协议
    </form>
  );
}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 表单输入区 */}
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
          {/* 用户名 */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">学员姓名：</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleFieldChange}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* 单选框 (Radio) */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">技术倾向 (Radio 互斥单选)：</label>
            <div className="flex items-center gap-4">
              {[
                { id: 'male', label: '前端研发 (FrontEnd)' },
                { id: 'female', label: '全栈开发 (FullStack)' },
                { id: 'other', label: '架构与工程化 (DevOps)' },
              ].map((r) => (
                <label key={r.id} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="gender"
                    value={r.id}
                    checked={formData.gender === r.id}
                    onChange={handleFieldChange}
                    className="accent-indigo-600"
                  />
                  <span className="text-slate-700">{r.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 下拉菜单 (Select) */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">经验水平 (Select 下拉选择)：</label>
            <select
              name="experience"
              value={formData.experience}
              onChange={handleFieldChange}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              <option value="junior">初级工程师 (0-1 年)</option>
              <option value="intermediate">中级资深工程师 (2-4 年)</option>
              <option value="senior">高级架构师 (5 年+)</option>
            </select>
          </div>

          {/* 多选框组 (Checkbox Array) */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">掌握技能 (Checkbox 多选集合)：</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'react', label: 'React 18 & 19' },
                { key: 'vite', label: 'Vite 现代化构建' },
                { key: 'tailwind', label: 'Tailwind CSS 样式' },
                { key: 'router', label: 'React Router 路由' },
              ].map((skill) => (
                <label
                  key={skill.key}
                  className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition ${
                    formData.skills.includes(skill.key)
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-medium'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.skills.includes(skill.key)}
                    onChange={() => handleSkillToggle(skill.key)}
                    className="rounded accent-indigo-600"
                  />
                  <span>{skill.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 备注 Textarea */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">学习目标备注：</label>
            <textarea
              name="remarks"
              rows={2}
              value={formData.remarks}
              onChange={handleFieldChange}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* 单个协议复选框 */}
          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              name="subscribeNewsletter"
              checked={formData.subscribeNewsletter}
              onChange={handleFieldChange}
              className="rounded accent-indigo-600"
            />
            <span className="text-slate-600">同意接收 React 官方技术周刊与更新推送</span>
          </label>

          {/* 按钮组 */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="flex items-center gap-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition"
            >
              <Send className="w-3.5 h-3.5" />
              提交表单 (Submit)
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重置
            </button>
          </div>
        </form>

        {/* 实时 State JSON 监控视窗 */}
        <div className="bg-slate-900 text-slate-200 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3 text-xs font-bold text-indigo-400">
              <span>📊 实时 React 表单 State 数据快照</span>
              <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">
                2-Way Controlled
              </span>
            </div>
            <pre className="text-xs font-mono text-emerald-400 overflow-x-auto leading-relaxed">
              {JSON.stringify(formData, null, 2)}
            </pre>
          </div>

          {submittedData && (
            <div className="mt-4 p-3 bg-emerald-950/80 border border-emerald-800/80 rounded-lg text-emerald-300 text-xs">
              <span className="font-bold">✅ 表单已成功提交校验！</span>
              <p className="mt-1 text-[11px] text-emerald-400">已打包输出为标准化 Payload 格式。</p>
            </div>
          )}
        </div>
      </div>
    </DemoContainer>
  );
}
