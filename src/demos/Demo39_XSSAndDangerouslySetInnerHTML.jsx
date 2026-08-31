import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { ShieldCheck, ShieldAlert, AlertTriangle, Lock, Eye, EyeOff, Code, CheckCircle2 } from 'lucide-react';

/**
 * 知识点 39：React 安全防线 (XSS 防御) 与 dangerouslySetInnerHTML 规范
 */

export default function Demo39_XSSAndDangerouslySetInnerHTML() {
  const [userInput, setUserInput] = useState('<img src="invalid-url" onerror="alert(\'XSS 攻击注入成功!\')" /> <b style="color:red">恶意脚本注入测试</b>');
  const [allowDangerous, setAllowDangerous] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // 模拟安全过滤库 (如 DOMPurify)
  const sanitizeHTML = (html) => {
    // 简易替换剥离危险的 script 与 onerror/onload 内联执行属性
    return html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/onerror\s*=\s*"[^"]*"/gi, 'data-blocked-onerror')
      .replace(/onload\s*=\s*"[^"]*"/gi, 'data-blocked-onload')
      .replace(/javascript:/gi, 'blocked-javascript:');
  };

  return (
    <DemoContainer
      number={39}
      title="React 安全机制 (XSS 防御与 dangerouslySetInnerHTML 规范)"
      category="七、高级架构与路由"
      description="React 默认将所有 JSX 表达式中的字符串进行 HTML 实体编码转义，天然免疫绝大多数 XSS (跨站脚本攻击)。然而在富文本展示等必须渲染原始 HTML 的场景下，若不当使用 dangerouslySetInnerHTML 或处理 href 链接，仍会导致严重的安全漏洞。"
      tags={['XSS防御', 'dangerouslySetInnerHTML', 'DOMPurify', 'HTML转义', '安全规范']}
      takeaways={[
        '默认转义机制：在 JSX 中使用 <div>{userInput}</div> 时，React 会将 <、>、&、"、\' 自动转义为 HTML 实体，杜绝脚本注入',
        'dangerouslySetInnerHTML 命名深意：故意命名为 dangerous（危险），提醒开发者必须经过 DOMPurify 等专业安全过滤后再注入 DOM',
        'href 协议注入漏洞：即使使用了 React，直接绑定 <a href={userLink}> 仍可能被利用 javascript:alert(1) 伪协议攻击，必须做协议白名单校验',
      ]}
      pitfalls={[
        '严禁将未经净化的富文本直接传递给 dangerouslySetInnerHTML={{ __html: rawHtml }}',
        '避免使用 eval() 或 new Function() 动态解析并执行用户传入的字符串',
      ]}
      sourceCode={`import DOMPurify from 'dompurify';

export default function SafeRichText({ rawHtml, userUrl }) {
  // 1. 正确做法：使用 DOMPurify 净化后再进行危险 HTML 注入
  const cleanHtml = DOMPurify.sanitize(rawHtml);

  // 2. 正确做法：对 a 标签链接进行协议白名单过滤 (防 javascript: 伪协议)
  const isSafeUrl = /^https?:\/\//i.test(userUrl);

  return (
    <div>
      {/* 安全注入净化后的 HTML */}
      <div dangerouslySetInnerHTML={{ __html: cleanHtml }} />

      {/* 安全链接绑定 */}
      {isSafeUrl ? (
        <a href={userUrl} target="_blank" rel="noopener noreferrer">安全外链</a>
      ) : (
        <span>不安全的链接协议已拦截</span>
      )}
    </div>
  );
}`}
    >
      <div className="space-y-4">
        {/* 输入与控制面板 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <Code className="w-4 h-4 text-indigo-600" />
              测试输入：模拟含有恶意脚本的富文本
            </span>
            <button
              onClick={() => {
                setUserInput('<img src="x" onerror="console.warn(\'恶意代码触发！\')" /> <h3>🎉 恭喜获得大奖！</h3> <p>点击立即领取</p>');
                addLog('📝 已填充模拟恶意 HTML 脚本');
              }}
              className="text-[11px] px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
            >
              填充测试 Payload
            </button>
          </div>

          <textarea
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            rows={3}
            className="w-full p-2.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* 对比展示 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 默认 JSX 转义 */}
          <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
              <span className="font-bold text-xs text-emerald-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                1. React 默认 JSX 转义 (100% 安全)
              </span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-mono px-2 py-0.5 rounded font-bold">
                Auto-Escaped
              </span>
            </div>
            <p className="text-xs text-slate-500">React 自动将特殊字符转义为纯文本，绝不作为真实 HTML 标签解析：</p>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-800 break-all">
              {userInput}
            </div>
          </div>

          {/* dangerouslySetInnerHTML 净化后注入 */}
          <div className="bg-white p-4 rounded-xl border border-indigo-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
              <span className="font-bold text-xs text-indigo-900 flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-indigo-600" />
                2. DOMPurify 净化后安全渲染
              </span>
              <span className="text-[10px] bg-indigo-100 text-indigo-800 font-mono px-2 py-0.5 rounded font-bold">
                Sanitized
              </span>
            </div>
            <p className="text-xs text-slate-500">过滤掉 onerror 等危险事件属性后安全解析 HTML 标签与样式：</p>
            <div
              className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs break-all"
              dangerouslySetInnerHTML={{ __html: sanitizeHTML(userInput) }}
            />
          </div>
        </div>

        {/* 调试日志 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="React 安全防御与转义日志捕获" />
      </div>
    </DemoContainer>
  );
}
