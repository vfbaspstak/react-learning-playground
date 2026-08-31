# ⚛️ React 核心知识点全景学习工程 (React 19 + Vite)

> 一个基于 **React 19 + Vite + Tailwind CSS** 的全景交互式学习与实战工程，涵盖 **40 个核心知识点**、全可交互 Demo、源码展示、心智模型分析与避坑指南。

---

## 🌟 工程特性

- **🚀 现代技术栈**：基于最新 **React 19 原生运行时**，包含 `useActionState`、`useOptimistic`、`use()` API 以及 `useFormStatus` 等最新特性。
- **📦 40 讲全景覆盖**：从零基础语法、核心 Hooks、数据流架构、性能调优到 Fiber 双缓存、自动批处理、SSR 水合与 RSC 架构。
- **🎮 100% 可交互实战**：每个知识点均配有实时渲染视图、控制台日志时序追踪器、关键要点总结以及高亮源码对照。
- **🛡️ 避坑指南与深度机制**：详细解析 `{}` 引用陷阱、闭包陷阱、批处理时序、XSS 防御、WAI-ARIA 无障碍等实战问题。

---

## 📚 40 大核心知识点目录导航

### 一、基础核心语法
1. **JSX 语法与嵌套规则**：表达式、注释、JSX 属性、Fragment 与嵌套规范
2. **函数组件与 Props 传参**：组件导入导出、Props 解构、默认值与 `props.children`
3. **useState 状态与受控/非受控**：状态变更触发渲染、事件传参、受控组件 vs 非受控 `useRef`

### 二、渲染与控制流
11. **条件渲染的 4 种经典模式**：三元运算符、逻辑与 (`&&`) 短路陷阱、元素变量、Switch/映射表
12. **列表渲染与 Key 机制 CRUD 实战**：`map` 循环渲染、`key` 的唯一性与 DOM 复用原理、增删改查实战
13. **组件组合与插槽设计**：`props.children` 基础插槽、具名 Props 插槽、复合弹窗设计（组合优于继承）
32. **Render Props (渲染属性) 设计模式与演进**：Function as Child 函数子元素、逻辑与 UI 解耦对比

### 三、事件与表单交互
17. **合成事件机制与冒泡阻止**：`SyntheticEvent` 原理、`e.stopPropagation`、`e.preventDefault` 与原生对比
18. **全能表单组件开发**：多选框 Checkbox、单选框 Radio、下拉选择 Select 及表单重置校验

### 四、核心 Hooks 实战
4. **useEffect 副作用与生命周期**：依赖数组心智模型、挂载/更新/卸载模拟与清理函数防泄漏
5. **useRef 获取 DOM 与持久变量**：直接访问真实 DOM 节点、存储跨渲染持久数据防 re-render
6. **useContext 跨层级上下文通信**：`createContext` 创建上下文、Provider 注入与消费避免 Props 逐级传递
7. **useReducer 复杂状态机管理**：Action + Reducer 状态转移规范、多字段与复杂交互逻辑
10. **函数组件生命周期思维模型**：从类组件到函数组件的生命周期转变：Mount、Update、Unmount 与时序
34. **防抖 (useDebounce) 与节流 (useThrottle) Hook 封装**：规避闭包与重渲染失效陷阱、实时联想搜索

### 五、通信与状态管理
15. **useContext + useReducer 简易全局 Store**：免第三方库实现类似 Redux 的全局状态仓库（购物车与用户信息）
19. **组件通信全景模式**：父传子、子传父回调、状态提升兄弟通信、跨层级 Provider 通信
37. **现代数据流架构：客户端状态 vs 服务端缓存 (React Query)**：解耦 Client State 与 Server State、Stale-While-Revalidate 与自动失效机制

### 六、性能优化与封装
8. **性能优化 (useMemo/useCallback/memo)**：`useMemo` 缓存耗时计算、`useCallback` 缓存函数引用、`React.memo` 浅比较
9. **自定义 Hook 封装与规范**：抽离复用业务逻辑 (`useLocalStorage`, `useWindowSize`, `useCounter`)
25. **渲染机制剖析与 React.memo 引用失效陷阱**：组件 Re-render 触发链深度追踪、`{} !== {}` 引用陷阱与解法对比
29. **高阶组件 (HOC) 设计模式与属性代理**：纯函数组件增强器、Props Proxy 属性代理、`withAuth` 权限拦截
31. **虚拟列表与大数据长列表渲染 (Virtual Windowing)**：10,000 条大数据 60fps 滚动、可视区裁剪计算与 DOM 内存常驻

### 七、高级架构与路由
14. **React Router 核心与路由守卫**：路由配置、嵌套路由 Outlet、动态参数 `:id`、`useNavigate` 与权限守卫
16. **异步数据请求、Loading 与 AbortController**：模拟真实 API 调用、Loading 骨架态、错误捕获与竞态取消
20. **Error Boundary 错误边界与 Suspense 懒加载**：捕获渲染崩溃错误 Fallback UI、`React.lazy` 代码拆分与 Suspense 加载占位
21. **useLayoutEffect 防闪烁与 forwardRef 暴露 API**：DOM 同步测量执行时机、`forwardRef` + `useImperativeHandle` 向上暴露方法
23. **ReactDOM.createPortal 全局传送门**：突破父级 `overflow:hidden` 和 `z-index` 限制，将弹窗传送至 body 顶层
30. **乐观更新 (Optimistic UI) 与失败自动回滚**：0ms 即时响应体验、保存快照 Snapshot 与网络超时自动回滚恢复
39. **React 安全机制 (XSS 防御与 dangerouslySetInnerHTML 规范)**：JSX 自动实体编码转义、DOMPurify 净化防线与 `javascript:` 协议漏洞拦截
40. **无障碍访问 (Accessibility / a11y) 与 WAI-ARIA 规范**：JSX 中 `aria-*` 与 `data-*` 命名规范、键盘方向键导航 (Tabs) 与焦点管理

### 八、React 18/19 与底层机制
22. **React 18 并发特性 (useTransition / useDeferredValue / useId)**：降低重计算渲染优先级保证输入不卡顿、延迟搜索值、生成唯一可访问 ID
24. **React 18 StrictMode 严格模式与清理函数实战**：严格模式双重挂载测试、Event Listener 与 WebSocket 清理防内存泄漏
26. **React 18 自动批处理与 flushSync 强制同步**：异步任务全批处理合并渲染、`flushSync` 退出批处理立即刷新 DOM
27. **useSyncExternalStore 订阅外部原生数据源**：并发模式下杜绝界面 Tearing 撕裂、订阅浏览器网络与原生 Store
28. **Fiber 架构、双缓存与 Diff 算法机制**：单向链表结构 (`child`/`sibling`/`return`)、双缓存切换与 Diff 3 大准则
33. **React 19 原生 Actions 与 useActionState / useFormStatus**：异步 Action 范式、无需手动维护 isPending 与 Form 表单革命
35. **React SSR 服务端渲染与客户端水合 (Hydration) 机制**：全生命周期时序流、Hydration Mismatch 水合不匹配报错与安全防坑
36. **React 19 原生 useOptimistic 与 use() API 革命**：声明式 0ms 乐观更新即时回滚、`use(Promise)` 渲染期解包与条件分支 Hook
38. **React Server Components (RSC) 服务端组件与 'use client' 边界**：0KB Bundle 服务端独占执行、直连数据库与客户端边界序列化传参规范

---

## 🛠️ 本地运行与开发

```bash
# 1. 克隆项目
git clone <repository-url>
cd react-learning-encyclopedia

# 2. 安装依赖
npm install

# 3. 启动本地开发服务 (默认端口 3000)
npm run dev

# 4. 构建生产产物
npm run build
```

---

## 🎯 目录结构

```text
├── index.html                   # HTML 入口
├── package.json                 # 项目依赖配置 (React 19 + Vite + Tailwind)
├── src/
│   ├── main.tsx                 # React 19 createRoot 入口
│   ├── App.jsx                  # 根应用组件与 40 讲路由/Tab分发
│   ├── components/              # 通用组件 (DemoContainer, LogConsole, Header, Sidebar 等)
│   ├── data/
│   │   └── topics.js            # 40 个知识点的完整元数据清单与分类映射
│   └── demos/                   # 40 个独立完整的交互式 Demo (Demo01 ~ Demo40)
└── README.md                    # 项目全景文档
```
