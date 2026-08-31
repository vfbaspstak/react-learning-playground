import React, { useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import { Plus, Trash2, Edit3, Check, Search, ArrowUpDown, Tag } from 'lucide-react';

/**
 * 知识点 12：列表渲染 map、key、列表增删改查实战
 */
export default function Demo12_ListRenderingCRUD() {
  // 1. 列表数据源
  const [courses, setCourses] = useState([
    { id: 1, title: 'React 18 核心精讲', category: '前端框架', price: 199, isDone: true },
    { id: 2, title: 'Vite 5 现代化工程体系', category: '工程化', price: 129, isDone: false },
    { id: 3, title: 'TypeScript 全面掌握', category: '语言基础', price: 99, isDone: true },
    { id: 4, title: 'Tailwind CSS 极速开发', category: '样式布局', price: 69, isDone: false },
  ]);

  // 新增输入状态
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('前端框架');
  const [newPrice, setNewPrice] = useState(88);

  // 搜索与排序状态
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'price-asc' | 'price-desc'

  // 编辑中状态
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');

  // 增 (Create)
  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const newCourse = {
      id: Date.now(), // 保证唯一 Key
      title: newTitle.trim(),
      category: newCategory,
      price: Number(newPrice) || 50,
      isDone: false,
    };
    setCourses([newCourse, ...courses]);
    setNewTitle('');
  };

  // 删 (Delete)
  const handleDelete = (id) => {
    setCourses(courses.filter((item) => item.id !== id));
  };

  // 改 (Update)
  const handleToggleDone = (id) => {
    setCourses(
      courses.map((item) => (item.id === id ? { ...item, isDone: !item.isDone } : item))
    );
  };

  const handleStartEdit = (course) => {
    setEditingId(course.id);
    setEditingTitle(course.title);
  };

  const handleSaveEdit = (id) => {
    setCourses(
      courses.map((item) => (item.id === id ? { ...item, title: editingTitle } : item))
    );
    setEditingId(null);
  };

  // 查与过滤 (Filter & Sort)
  const filteredCourses = courses
    .filter((item) => item.title.toLowerCase().includes(searchTerm.toLowerCase()) || item.category.includes(searchTerm))
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return 0;
    });

  return (
    <DemoContainer
      number={12}
      title="列表渲染与 Key 机制 (CRUD 增删改查实战)"
      category="二、渲染与控制流"
      description="React 通过 JS 原生 Array.prototype.map 渲染数组列表。Key 属性是 React 识别 DOM 节点身份的唯一身份证，在 Diff 算法中用于判断节点是移动、新增还是删除，极大地优化复用性能。"
      tags={['列表渲染', 'map', 'key 唯一性', 'CRUD 实战', 'Diff 优化']}
      takeaways={[
        '必须为列表中的每个顶层子元素提供唯一且稳定的 key 属性（通常是数据库 ID 或唯一时间戳）',
        'key 帮助 React 追踪哪些项改变了、增加了或者删除了，从而精确更新局部 DOM',
        '严禁使用 Math.random() 作为 key，这会导致每次渲染销毁重建所有 DOM 节点，丢失输入焦点与动画',
      ]}
      pitfalls={[
        '避免使用数组 index 作为 key！当对列表进行新增、删除或重排序时，使用 index 作为 key 会导致非受控表单输入错位与严重渲染 BUG',
      ]}
      sourceCode={`import React, { useState } from 'react';

export default function TodoListCRUD() {
  const [list, setList] = useState([
    { id: 1, text: '学习 React JSX' },
    { id: 2, text: '掌握 Hooks' }
  ]);
  const [text, setText] = useState('');

  // 增
  const addItem = () => {
    setList([...list, { id: Date.now(), text }]);
    setText('');
  };

  // 删
  const deleteItem = (id) => {
    setList(list.filter(item => item.id !== id));
  };

  return (
    <div>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={addItem}>添加</button>

      {/* map 遍历必须提供唯一 key */}
      <ul>
        {list.map(item => (
          <li key={item.id}>
            <span>{item.text}</span>
            <button onClick={() => deleteItem(item.id)}>删除</button>
          </li>
        ))}
      </ul>
    </div>
  );
}`}
    >
      <div className="space-y-4">
        {/* 新增输入栏 */}
        <form onSubmit={handleAdd} className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="输入新课程标题..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 flex-1 min-w-[160px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="前端框架">前端框架</option>
            <option value="工程化">工程化</option>
            <option value="语言基础">语言基础</option>
            <option value="样式布局">样式布局</option>
          </select>
          <div className="flex items-center gap-1">
            <span className="text-xs text-slate-500 font-medium">¥:</span>
            <input
              type="number"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="w-16 px-2 py-1.5 text-xs rounded-lg border border-slate-300"
            />
          </div>
          <button
            type="submit"
            className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" />
            添加课程 (Create)
          </button>
        </form>

        {/* 搜索与排序工具栏 */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="搜索课程名称或分类..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2 py-1 border border-slate-300 rounded-md bg-white text-xs"
            >
              <option value="default">默认排序</option>
              <option value="price-asc">价格从低到高 ↑</option>
              <option value="price-desc">价格从高到低 ↓</option>
            </select>
          </div>
        </div>

        {/* 课程列表卡片 */}
        <div className="space-y-2">
          {filteredCourses.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-white rounded-xl border border-slate-200">
              未找到匹配的课程记录
            </div>
          ) : (
            filteredCourses.map((course) => (
              <div
                key={course.id}
                className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                  course.isDone ? 'bg-slate-50 border-slate-200 opacity-75' : 'bg-white border-slate-200 shadow-xs'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={course.isDone}
                    onChange={() => handleToggleDone(course.id)}
                    className="w-4 h-4 rounded text-indigo-600 accent-indigo-600 cursor-pointer"
                  />

                  {editingId === course.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        className="px-2 py-1 border border-indigo-500 rounded text-xs"
                      />
                      <button
                        onClick={() => handleSaveEdit(course.id)}
                        className="px-2 py-1 bg-emerald-600 text-white rounded text-xs flex items-center gap-1"
                      >
                        <Check className="w-3 h-3" /> 保存
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-semibold ${course.isDone ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                          {course.title}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-medium">
                          {course.category}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">
                        Key ID: {course.id} | 单价: ¥{course.price}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {editingId !== course.id && (
                    <button
                      onClick={() => handleStartEdit(course)}
                      className="p-1 text-slate-400 hover:text-slate-700 transition"
                      title="编辑"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(course.id)}
                    className="p-1 text-rose-400 hover:text-rose-600 transition"
                    title="删除"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DemoContainer>
  );
}
