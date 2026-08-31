import React, { useReducer, useState } from 'react';
import DemoContainer from '../components/DemoContainer';
import { Plus, Minus, Trash2, ShoppingCart, RotateCcw } from 'lucide-react';

// 1. 初始状态定义
const initialCartState = {
  items: [
    { id: 101, name: 'React 18 进阶实战课', price: 199, quantity: 1 },
    { id: 102, name: 'Vite 架构指南与设计', price: 89, quantity: 2 },
  ],
  couponDiscount: 0,
};

// 2. 状态转移函数 Reducer (纯函数：根据当前 state 和 action 返回全新 state)
function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.items.find((item) => item.id === action.payload.id);
      if (existing) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload.id ? { ...item, quantity: item.quantity + 1 } : item
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: 1 }],
      };
    }

    case 'INCREASE_QTY':
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload ? { ...item, quantity: item.quantity + 1 } : item
        ),
      };

    case 'DECREASE_QTY':
      return {
        ...state,
        items: state.items
          .map((item) =>
            item.id === action.payload ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item
          ),
      };

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      };

    case 'APPLY_COUPON':
      return {
        ...state,
        couponDiscount: action.payload,
      };

    case 'RESET_CART':
      return initialCartState;

    default:
      throw new Error(`未知的 Action 类型: ${action.type}`);
  }
}

/**
 * 主演示组件
 */
export default function Demo07_UseReducer() {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState(99);

  // 计算总价
  const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const finalTotal = Math.max(0, subtotal - state.couponDiscount);

  // 处理新增商品
  const handleAddNewItem = (e) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    dispatch({
      type: 'ADD_ITEM',
      payload: {
        id: Date.now(),
        name: newItemName.trim(),
        price: Number(newItemPrice) || 50,
      },
    });
    setNewItemName('');
  };

  return (
    <DemoContainer
      number={7}
      title="useReducer 复杂状态机管理 (购物车实战)"
      category="四、核心 Hooks 实战"
      description="useReducer 是 useState 的进阶替代方案，遵循 Flux / Redux 的单向数据流理念。它将状态如何更新的复杂业务逻辑集中在纯函数 Reducer 中，通过 dispatch(action) 触发意图明确的状态迁移，非常适合管理多字段、多操作的复杂状态。"
      tags={['useReducer', 'Reducer', 'Dispatch', 'Action', '状态机']}
      takeaways={[
        '语法：const [state, dispatch] = useReducer(reducer, initialState)',
        'Reducer 必须是一个无副作用的纯函数：(state, action) => newState',
        'Action 通常是一个带有 type 字段的对象：dispatch({ type: "ADD_ITEM", payload: item })',
        '不可变更新原则：必须返回全新对象/数组（如 {...state, items: [...]}），不能直接修改 state.items.push()',
      ]}
      pitfalls={[
        '禁止在 Reducer 中进行异步操作（如 fetch 请求）、生成随机数或执行 DOM 操作；所有异步必须在组件或自定义 Hook 中完成后再 dispatch',
        '直接修改原 state 属性而不进行深/浅拷贝会导致 React 认为引用未变而跳过视图渲染',
      ]}
      sourceCode={`import React, { useReducer } from 'react';

// 1. 定义 Reducer 纯函数
function counterReducer(state, action) {
  switch (action.type) {
    case 'INCREMENT':
      return { count: state.count + action.payload };
    case 'DECREMENT':
      return { count: state.count - 1 };
    case 'RESET':
      return { count: 0 };
    default:
      return state;
  }
}

// 2. 在组件中调用 useReducer
export default function Counter() {
  const [state, dispatch] = useReducer(counterReducer, { count: 0 });

  return (
    <div>
      <p>当前总数: {state.count}</p>
      {/* 3. dispatch 发送 Action 意图 */}
      <button onClick={() => dispatch({ type: 'INCREMENT', payload: 5 })}>+5</button>
      <button onClick={() => dispatch({ type: 'DECREMENT' })}>-1</button>
      <button onClick={() => dispatch({ type: 'RESET' })}>重置</button>
    </div>
  );
}`}
    >
      <div className="space-y-4">
        {/* 新增商品表单 */}
        <form onSubmit={handleAddNewItem} className="flex flex-wrap items-center gap-2 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
          <input
            type="text"
            placeholder="商品名称 (如: TypeScript 深入浅出)"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 flex-1 min-w-[180px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="flex items-center gap-1">
            <span className="text-xs text-slate-500 font-medium">价格 ¥:</span>
            <input
              type="number"
              min="1"
              value={newItemPrice}
              onChange={(e) => setNewItemPrice(e.target.value)}
              className="w-20 px-2 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            添加商品 (dispatch ADD_ITEM)
          </button>
        </form>

        {/* 购物车商品列表 */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-bold text-slate-800">购物车明细清单</span>
            </div>
            <button
              onClick={() => dispatch({ type: 'RESET_CART' })}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 transition"
            >
              <RotateCcw className="w-3 h-3" />
              清空重置
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {state.items.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">购物车空空如也，请点击上方添加商品</div>
            ) : (
              state.items.map((item) => (
                <div key={item.id} className="p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <h5 className="font-semibold text-slate-800">{item.name}</h5>
                    <span className="text-slate-500 font-mono">单价：¥{item.price}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* 数量加减与删除操作触发不同 action */}
                    <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                      <button
                        onClick={() => dispatch({ type: 'DECREASE_QTY', payload: item.id })}
                        className="px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 transition"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 py-1 font-mono font-bold bg-white text-slate-800">{item.quantity}</span>
                      <button
                        onClick={() => dispatch({ type: 'INCREASE_QTY', payload: item.id })}
                        className="px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 transition"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="font-mono font-bold text-indigo-600 w-16 text-right">
                      ¥{item.price * item.quantity}
                    </span>

                    <button
                      onClick={() => dispatch({ type: 'REMOVE_ITEM', payload: item.id })}
                      className="text-rose-500 hover:text-rose-700 p-1 transition"
                      title="移除商品"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* 结算底栏 */}
          <div className="p-4 bg-slate-50/80 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-600">优惠券折扣：</span>
              <button
                onClick={() => dispatch({ type: 'APPLY_COUPON', payload: 50 })}
                className="px-2 py-1 rounded bg-amber-100 text-amber-800 font-semibold border border-amber-200 hover:bg-amber-200 transition"
              >
                立减 ¥50 券 (dispatch APPLY_COUPON)
              </button>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-slate-500">原价: ¥{subtotal} | 优惠: -¥{state.couponDiscount}</span>
              <div className="text-right">
                <span className="text-slate-700 font-medium">实付总额：</span>
                <span className="text-base font-bold text-indigo-600 font-mono">¥{finalTotal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DemoContainer>
  );
}
