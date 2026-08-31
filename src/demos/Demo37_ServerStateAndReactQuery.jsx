import React, { useState, useEffect } from 'react';
import DemoContainer from '../components/DemoContainer';
import LogConsole from '../components/LogConsole';
import { Database, RefreshCw, Layers, CheckCircle2, ShieldAlert, Zap, Globe, Sparkles, Clock } from 'lucide-react';

/**
 * 知识点 37：现代数据流架构：客户端状态 (Client State) vs 服务端缓存 (Server State / React Query)
 */

// 模拟极简 React Query (Server State Cache Engine)
class MiniQueryClient {
  constructor() {
    this.cache = new Map();
    this.subscribers = new Set();
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  notify() {
    this.subscribers.forEach((cb) => cb());
  }

  getQueryData(key) {
    return this.cache.get(key);
  }

  setQueryData(key, data) {
    const existing = this.cache.get(key) || {};
    this.cache.set(key, {
      ...existing,
      data,
      updatedAt: Date.now(),
      status: 'success',
      isStale: false,
    });
    this.notify();
  }

  invalidateQueries(key) {
    const item = this.cache.get(key);
    if (item) {
      item.isStale = true;
      this.notify();
    }
  }

  clear() {
    this.cache.clear();
    this.notify();
  }
}

const globalQueryClient = new MiniQueryClient();

// 模拟后端远程 API
function fakeFetchProductsAPI() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 101, name: 'MacBook Pro M4', stock: 12, price: 15999 },
        { id: 102, name: 'iPad Pro 13"', stock: 45, price: 8999 },
        { id: 103, name: 'Studio Display', stock: 8, price: 11499 },
      ]);
    }, 1000);
  });
}

export default function Demo37_ServerStateAndReactQuery() {
  // 1. 纯客户端 UI 状态 (Client State)
  const [activeTab, setActiveTab] = useState('products');
  const [filterQuery, setFilterQuery] = useState('');
  const [logs, setLogs] = useState([]);

  // 2. 服务端状态 (Server State 模拟 Hook: useQuery)
  const [queryState, setQueryState] = useState({
    data: globalQueryClient.getQueryData('products')?.data || null,
    isLoading: false,
    isFetching: false,
    isStale: true,
    updatedAt: null,
  });

  const addLog = (msg) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // 订阅 Query Client 缓存变化
  useEffect(() => {
    const unsubscribe = globalQueryClient.subscribe(() => {
      const cached = globalQueryClient.getQueryData('products');
      if (cached) {
        setQueryState((prev) => ({
          ...prev,
          data: cached.data,
          isStale: cached.isStale,
          updatedAt: cached.updatedAt,
        }));
      }
    });
    return unsubscribe;
  }, []);

  // 触发获取远程数据 (支持 Stale-While-Revalidate 机制)
  const fetchProducts = async (force = false) => {
    const cached = globalQueryClient.getQueryData('products');
    const hasCache = !!cached?.data;

    if (hasCache && !force && !cached.isStale) {
      addLog(`⚡ [命中 0ms 内存缓存] 直接复用 Cache 数据，未产生多余网络请求！`);
      return;
    }

    if (hasCache) {
      addLog(`🔄 [Stale-While-Revalidate] 优先展示陈旧缓存，同时在后台静默发起网络请求拉取最新数据...`);
    } else {
      addLog(`🌐 [首屏网络请求] 无缓存，开启 Loading 骨架态发起 API 请求...`);
    }

    setQueryState((prev) => ({ ...prev, isFetching: true, isLoading: !hasCache }));

    const result = await fakeFetchProductsAPI();
    globalQueryClient.setQueryData('products', result);

    setQueryState((prev) => ({ ...prev, isFetching: false, isLoading: false }));
    addLog(`✅ [数据同步完成] 远程商品数据已更新并存入 QueryClient 缓存 (3条记录)`);
  };

  // 模拟数据突变 (Mutation: 购买减库存)
  const handlePurchase = (id) => {
    const currentData = queryState.data || [];
    const updated = currentData.map((item) =>
      item.id === id ? { ...item, stock: Math.max(0, item.stock - 1) } : item
    );
    globalQueryClient.setQueryData('products', updated);
    addLog(`🛒 [Mutation 数据突变] 成功购买商品 ID:${id}，即时更新本地缓存`);
  };

  // 标记缓存过期 (Invalidate)
  const handleInvalidate = () => {
    globalQueryClient.invalidateQueries('products');
    addLog(`⚠️ [invalidateQueries] 已将 'products' 缓存标记为 Stale (过期)，下次聚焦或导航将自动刷新`);
  };

  // 首次挂载
  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = (queryState.data || []).filter((p) =>
    p.name.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <DemoContainer
      number={37}
      title="现代数据流架构：客户端状态 vs 服务端缓存 (React Query)"
      category="五、通信与状态管理"
      description="现代 React 架构的一大分水岭是彻底解耦【客户端 UI 状态 (Client State)】与【服务端远程数据 (Server State)】。传统使用 Redux 或 useState 手动存储 API 响应会导致巨大的样板代码与竞态问题；而 TanStack Query / SWR 通过声明式查询、自动垃圾回收、Stale-While-Revalidate 与按需刷新重塑了现代数据架构。"
      tags={['React Query', 'Server State', 'Client State', 'SWR', '缓存架构', 'Stale-While-Revalidate']}
      takeaways={[
        'Client State (客户端状态)：控制纯 UI 行为（如弹窗开关、当前激活 Tab、表单草稿），完全由本地组件掌控',
        'Server State (服务端状态)：属于远程异步数据（商品列表、用户信息），具有异步、共享所有权、随时可能在远端变更的特征',
        'Stale-While-Revalidate 哲学：先立即返回过期缓存以达到 0ms 秒开，同时后台静默 Fetch 最新数据无缝平滑替换',
        '自动失效机制 (Invalidate)：执行 Mutation 后只需宣告 queryClient.invalidateQueries(key)，相关组件自动按需重拉',
      ]}
      pitfalls={[
        '避免在 Redux / Zustand 中重复存储已由 React Query 管理的 API 数据，这会导致一份数据在两处同步的单向数据流灾难',
      ]}
      sourceCode={`import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// 现代 Server State 获取范式
function ProductList() {
  const queryClient = useQueryClient();

  // 1. 声明式订阅服务端缓存：自动管理 Loading, Error, Cache, Refetch
  const { data: products, isLoading, isFetching } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProductsAPI,
    staleTime: 1000 * 60 * 5, // 5 分钟内保持新鲜
  });

  // 2. 数据突变 Mutation
  const mutation = useMutation({
    mutationFn: purchaseProductAPI,
    onSuccess: () => {
      // 3. 自动让缓存过期并重新触发刷新
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });

  if (isLoading) return <SkeletonLoader />;

  return (
    <div>
      {isFetching && <span>后台静默同步中...</span>}
      {products.map(p => <ProductCard key={p.id} item={p} onBuy={mutation.mutate} />)}
    </div>
  );
}`}
    >
      <div className="space-y-4">
        {/* 对比看板与控制条 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 客户端 UI 状态面板 */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-500" />
                1. 纯客户端 UI 状态 (Client State: useState)
              </span>
              <span className="text-[10px] bg-amber-50 text-amber-800 px-2 py-0.5 rounded font-mono font-bold">
                同步 / 本地独占
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('products')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeTab === 'products' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  商品浏览 Tab
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeTab === 'settings' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  分类过滤 Tab
                </button>
              </div>
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="客户端即时过滤搜索词..."
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-sans"
              />
            </div>
          </div>

          {/* 服务端缓存状态面板 */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                <Database className="w-4 h-4 text-indigo-600" />
                2. 服务端缓存状态 (Server State: Query Cache)
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                queryState.isStale ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {queryState.isStale ? '⚠️ Stale (已过期)' : '✨ Fresh (新鲜)'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => fetchProducts(false)}
                className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold transition flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${queryState.isFetching ? 'animate-spin' : ''}`} />
                读取/后台 Revalidate
              </button>
              <button
                onClick={handleInvalidate}
                className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg text-xs font-semibold transition flex items-center gap-1"
              >
                <Clock className="w-3.5 h-3.5" /> 标记缓存过期 (Invalidate)
              </button>
              <button
                onClick={() => {
                  globalQueryClient.clear();
                  setQueryState({ data: null, isLoading: false, isFetching: false, isStale: true, updatedAt: null });
                  addLog('🗑️ [Cache 清空] 已彻底清空全局内存缓存');
                }}
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs transition"
              >
                清空缓存
              </button>
            </div>
          </div>
        </div>

        {/* 商品列表展示 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-indigo-600" />
              远程商品数据 (支持 0ms 瞬间缓存渲染 + 后台静默刷新)
            </span>
            {queryState.isFetching && (
              <span className="text-[11px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded font-mono animate-pulse flex items-center gap-1">
                <RefreshCw className="w-3 h-3 animate-spin" /> 后台 Revalidate 同步中...
              </span>
            )}
          </div>

          {queryState.isLoading ? (
            <div className="py-8 text-center space-y-2">
              <RefreshCw className="w-6 h-6 text-indigo-500 animate-spin mx-auto" />
              <p className="text-xs text-slate-500">首屏加载中，正在向远端请求数据...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">暂无匹配商品或缓存已清空</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {filteredProducts.map((product) => (
                <div key={product.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{product.name}</span>
                    <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                      ¥{product.price}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 flex justify-between">
                    <span>库存状态:</span>
                    <strong className={product.stock > 0 ? 'text-emerald-700 font-mono' : 'text-rose-600 font-mono'}>
                      {product.stock > 0 ? `${product.stock} 件` : '已售罄'}
                    </strong>
                  </div>
                  <button
                    onClick={() => handlePurchase(product.id)}
                    disabled={product.stock <= 0}
                    className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg text-[11px] font-semibold transition"
                  >
                    模拟购买 (Mutation)
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 调试日志 */}
        <LogConsole logs={logs} onClear={() => setLogs([])} title="Server State 缓存与网络交互链路捕获" />
      </div>
    </DemoContainer>
  );
}
