import React, { useState } from 'react';
import Layout from './components/Layout';

// 导入 25 大核心知识点演示模块
import Demo01_JSX from './demos/Demo01_JSX';
import Demo02_ComponentsProps from './demos/Demo02_ComponentsProps';
import Demo03_StateAndEvents from './demos/Demo03_StateAndEvents';
import Demo04_EffectLifecycle from './demos/Demo04_EffectLifecycle';
import Demo05_UseRef from './demos/Demo05_UseRef';
import Demo06_UseContext from './demos/Demo06_UseContext';
import Demo07_UseReducer from './demos/Demo07_UseReducer';
import Demo08_PerformanceOptimization from './demos/Demo08_PerformanceOptimization';
import Demo09_CustomHooks from './demos/Demo09_CustomHooks';
import Demo10_FunctionLifecycle from './demos/Demo10_FunctionLifecycle';
import Demo11_ConditionalRendering from './demos/Demo11_ConditionalRendering';
import Demo12_ListRenderingCRUD from './demos/Demo12_ListRenderingCRUD';
import Demo13_ComponentComposition from './demos/Demo13_ComponentComposition';
import Demo14_ReactRouter from './demos/Demo14_ReactRouter';
import Demo15_GlobalState from './demos/Demo15_GlobalState';
import Demo16_AsyncSideEffects from './demos/Demo16_AsyncSideEffects';
import Demo17_SyntheticEvents from './demos/Demo17_SyntheticEvents';
import Demo18_FormElements from './demos/Demo18_FormElements';
import Demo19_ComponentCommunication from './demos/Demo19_ComponentCommunication';
import Demo20_ErrorBoundarySuspense from './demos/Demo20_ErrorBoundarySuspense';
import Demo21_LayoutEffectImperative from './demos/Demo21_LayoutEffectImperative';
import Demo22_React18Concurrency from './demos/Demo22_React18Concurrency';
import Demo23_Portals from './demos/Demo23_Portals';
import Demo24_StrictModeAndCleanup from './demos/Demo24_StrictModeAndCleanup';
import Demo25_RenderMechanism from './demos/Demo25_RenderMechanism';
import Demo26_AutomaticBatching from './demos/Demo26_AutomaticBatching';
import Demo27_UseSyncExternalStore from './demos/Demo27_UseSyncExternalStore';
import Demo28_FiberArchitecture from './demos/Demo28_FiberArchitecture';
import Demo29_HigherOrderComponent from './demos/Demo29_HigherOrderComponent';
import Demo30_OptimisticUI from './demos/Demo30_OptimisticUI';
import Demo31_VirtualList from './demos/Demo31_VirtualList';
import Demo32_RenderProps from './demos/Demo32_RenderProps';
import Demo33_React19Actions from './demos/Demo33_React19Actions';
import Demo34_DebounceThrottle from './demos/Demo34_DebounceThrottle';
import Demo35_SSRHydration from './demos/Demo35_SSRHydration';
import Demo36_React19UseAndOptimistic from './demos/Demo36_React19UseAndOptimistic';
import Demo37_ServerStateAndReactQuery from './demos/Demo37_ServerStateAndReactQuery';
import Demo38_ReactServerComponents from './demos/Demo38_ReactServerComponents';
import Demo39_XSSAndDangerouslySetInnerHTML from './demos/Demo39_XSSAndDangerouslySetInnerHTML';
import Demo40_AccessibilityAndA11y from './demos/Demo40_AccessibilityAndA11y';

// 知识点映射表
const DEMO_COMPONENTS = {
  1: Demo01_JSX,
  2: Demo02_ComponentsProps,
  3: Demo03_StateAndEvents,
  4: Demo04_EffectLifecycle,
  5: Demo05_UseRef,
  6: Demo06_UseContext,
  7: Demo07_UseReducer,
  8: Demo08_PerformanceOptimization,
  9: Demo09_CustomHooks,
  10: Demo10_FunctionLifecycle,
  11: Demo11_ConditionalRendering,
  12: Demo12_ListRenderingCRUD,
  13: Demo13_ComponentComposition,
  14: Demo14_ReactRouter,
  15: Demo15_GlobalState,
  16: Demo16_AsyncSideEffects,
  17: Demo17_SyntheticEvents,
  18: Demo18_FormElements,
  19: Demo19_ComponentCommunication,
  20: Demo20_ErrorBoundarySuspense,
  21: Demo21_LayoutEffectImperative,
  22: Demo22_React18Concurrency,
  23: Demo23_Portals,
  24: Demo24_StrictModeAndCleanup,
  25: Demo25_RenderMechanism,
  26: Demo26_AutomaticBatching,
  27: Demo27_UseSyncExternalStore,
  28: Demo28_FiberArchitecture,
  29: Demo29_HigherOrderComponent,
  30: Demo30_OptimisticUI,
  31: Demo31_VirtualList,
  32: Demo32_RenderProps,
  33: Demo33_React19Actions,
  34: Demo34_DebounceThrottle,
  35: Demo35_SSRHydration,
  36: Demo36_React19UseAndOptimistic,
  37: Demo37_ServerStateAndReactQuery,
  38: Demo38_ReactServerComponents,
  39: Demo39_XSSAndDangerouslySetInnerHTML,
  40: Demo40_AccessibilityAndA11y,
};

export default function App() {
  const [activeTopicId, setActiveTopicId] = useState(1);

  const CurrentDemoComponent = DEMO_COMPONENTS[activeTopicId] || Demo01_JSX;

  return (
    <Layout activeTopicId={activeTopicId} onSelectTopic={setActiveTopicId}>
      <CurrentDemoComponent />
    </Layout>
  );
}
