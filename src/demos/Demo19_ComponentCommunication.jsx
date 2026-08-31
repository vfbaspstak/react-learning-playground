import React, { useState, createContext, useContext } from 'react';
import DemoContainer from '../components/DemoContainer';
import { ArrowDown, ArrowUp, ArrowRightLeft, Radio, Send } from 'lucide-react';

// 跨层级通信 Context
const CrossLevelContext = createContext();

/**
 * 通信模式 1 & 2: 子组件 A (接收父级 Props，并调用回调通知父级)
 */
function ChildA({ parentMessage, onChildSubmit }) {
  const [localInput, setLocalInput] = useState('');
  const { setBroadcastMessage } = useContext(CrossLevelContext);
  return (
    <div className="p-4 bg-white border border-indigo-200 rounded-xl shadow-xs space-y-2 text-xs">
      <div className="flex items-center gap-1.5 font-bold text-indigo-900 border-b border-indigo-100 pb-2">
        <ArrowDown className="w-3.5 h-3.5 text-indigo-600" />
        <span>子组件 A (Child A)</span>
      </div>

      {/* 父传子 */}
      <div className="bg-indigo-50/60 p-2.5 rounded-lg border border-indigo-100 text-indigo-900">
        <span className="font-semibold">📥 父传子 Props:</span>
        <p className="font-mono text-indigo-700 mt-0.5">{parentMessage || '(空)'}</p>
      </div>

      {/* 子传父 */}
      <div className="space-y-1.5 pt-1">
        <span className="font-semibold text-slate-700">📤 子传父 (通过 Callback 回调)：</span>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="输入回传给父级的内容..."
            value={localInput}
            onChange={(e) => setLocalInput(e.target.value)}
            className="px-2.5 py-1 text-xs border border-slate-300 rounded-md flex-1"
          />
          <button
            onClick={() => {
              if (!localInput) return;
              onChildSubmit(localInput);
              setBroadcastMessage(localInput);
              setLocalInput('');
            }}
            className="px-2.5 py-1 bg-indigo-600 text-white rounded-md font-semibold hover:bg-indigo-700"
          >
            回传
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * 通信模式 3: 兄弟组件 B (通过共同父组件的状态提升接收 A 的影响)
 */
function SiblingB({ sharedData }) {
  return (
    <div className="p-4 bg-white border border-amber-200 rounded-xl shadow-xs space-y-2 text-xs">
      <div className="flex items-center gap-1.5 font-bold text-amber-900 border-b border-amber-100 pb-2">
        <ArrowRightLeft className="w-3.5 h-3.5 text-amber-600" />
        <span>兄弟组件 B (Sibling B - 状态提升接收方)</span>
      </div>
      <p className="text-slate-500">
        A 与 B 之间没有直接连接。A 将状态通知给父组件，父组件将状态流转提升后作为 Props 传给 B：
      </p>
      <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-100 font-mono text-amber-900 font-bold">
        📢 共享状态数据: {sharedData || '等待接收...'}
      </div>
    </div>
  );
}

/**
 * 通信模式 4: 深层跨级组件
 */
function DeepNestedConsumer() {
  const { broadcastMessage, setBroadcastMessage } = useContext(CrossLevelContext);

  return (
    <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-xs space-y-2">
      <div className="flex items-center justify-between font-bold text-purple-900">
        <span className="flex items-center gap-1.5">
          <Radio className="w-3.5 h-3.5 text-purple-600" />
          4. 跨层级组件 (Context 广播通信)
        </span>
      </div>
      <p className="text-purple-800">
        直接从顶层 Context 读取广播数据：<b className="text-purple-900 font-mono">{broadcastMessage}</b>
      </p>
    </div>
  );
}

/**
 * 主演示组件 (父组件)
 */
export default function Demo19_ComponentCommunication() {
  // 父组件掌握的状态
  const [parentMsg, setParentMsg] = useState('来自父组件的初始配置指令');
  const [receivedFromChild, setReceivedFromChild] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('全链路广播：React 18 全景掌握');

  return (
    <DemoContainer
      number={19}
      title="React 组件通信四大全景模式"
      category="五、通信与状态管理"
      description="React 应用的核心是数据流转。掌握 1. 父传子 (Props)、2. 子传父 (回调函数)、3. 兄弟组件通信 (状态提升 Lifting State Up)、4. 跨层级通信 (Context 上下文) 四大经典模式是构建复杂工程的绝对基石。"
      tags={['组件通信', '父传子', '子传父', '状态提升', 'Context跨级']}
      takeaways={[
        '父传子：通过自定义 Props 属性直接传递数据或状态',
        '子传父：父组件向下传递函数，子组件在触发事件时调用该函数并将参数传递回父级',
        '兄弟通信：将两个兄弟组件共用的 State 提升到它们最近的共同父组件（Lifting State Up）',
        '跨层级通信：使用 React Context，让任意深度的子孙组件直接读取并订阅状态',
      ]}
      pitfalls={[
        '不要试图在子组件内部直接去修改父组件传入的对象属性，这会破坏单向数据流的可预测性与调试追踪',
      ]}
      sourceCode={`// 1. 父传子 & 子传父 (Props 与 回调函数)
function Parent() {
  const [shared, setShared] = useState('');

  // 接收子级传递的数据
  const handleChildData = (data) => setShared(data);

  return (
    <div>
      {/* 父传子通过 Props，子传父通过回调函数 */}
      <ChildA onSend={handleChildData} />
      {/* 状态提升：将数据传给兄弟组件 */}
      <SiblingB data={shared} />
    </div>
  );
}

function ChildA({ onSend }) {
  return <button onClick={() => onSend('Hello Brother!')}>发送</button>;
}

function SiblingB({ data }) {
  return <div>收到兄弟消息: {data}</div>;
}`}
    >
      <CrossLevelContext.Provider value={{ broadcastMessage, setBroadcastMessage }}>
        <div className="space-y-4">
          {/* 父组件控制区 */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-xs space-y-2 text-xs">
            <span className="font-bold text-slate-800">
              👑 共同父组件控制台 (Parent Component)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-slate-600 mb-1">修改发往子组件 A 的 Props：</label>
                <input
                  type="text"
                  value={parentMsg}
                  onChange={(e) => setParentMsg(e.target.value)}
                  className="w-full px-2.5 py-1 rounded border border-slate-300 bg-white"
                />
              </div>

              <div>
                <span className="block text-slate-600 mb-1">父组件接收到子组件 A 的最新回传：</span>
                <div className="p-1.5 bg-white rounded border border-slate-200 font-mono text-indigo-600 font-bold truncate">
                  {receivedFromChild || '(尚未回传)'}
                </div>
              </div>
            </div>
          </div>

          {/* 兄弟组件 A 与 B */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ChildA parentMessage={parentMsg} onChildSubmit={(val) => setReceivedFromChild(val)} />
            <SiblingB sharedData={receivedFromChild} />
          </div>

          {/* 跨层级 Context 消费 */}
          <DeepNestedConsumer />
        </div>
      </CrossLevelContext.Provider>
    </DemoContainer>
  );
}
