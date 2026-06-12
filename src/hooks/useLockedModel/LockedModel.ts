import { ref, watch, readonly, nextTick, Ref, DeepReadonly } from 'vue';

import { $lodash } from '@/plugin/tool.js';

/**
 * useLockedModel - 强主权双向绑定 Hook
 * @param props 组建的 props 对象
 * @param emit 组建的 emit 方法
 * @param name 绑定的属性名 (如 'modelValue')
 * @param initialValue 内部初始值
 */
export function LockedModel<P extends Record<string, any>, K extends keyof P, T = P[K]>(
  props: P,
  emit: (event: `update:${Extract<K, string>}`, value: T) => void,
  name: K,
  initialValue: T
) {
  const emitKey = `update:${String(name)}` as `update:${Extract<K, string>}`;

  // 内部状态
  const internalState = ref(initialValue) as Ref<T>;

  // 状态锁：防止 emit 引起的 props 变化触发回滚死循环
  let isSyncing = false;

  // 核心拦截：监听外部 Props 变化
  watch(
    () => props[name],
    (newValFromParent) => {
      // 如果是由于内部 update 引起的 props 变化，则跳过拦截
      if (isSyncing) return;

      // 拦截逻辑：如果外部值与内部不符，强行回滚父组件
      if (!$lodash.isEqual(newValFromParent, internalState.value)) {
        console.warn(`[LockedModel] 拦截到 "${String(name)}" 的非法外部修改，已回滚。`);
        emit(emitKey, internalState.value);
      }
    },
    { deep: true }
  );

  /**
   * 唯一合法的更新入口
   */
  const update = (newValue: T) => {
    isSyncing = true;
    internalState.value = newValue;
    emit(emitKey, newValue);
    // 在下一个 tick 释放锁，确保 props 更新已到达父组件
    nextTick(() => {
      isSyncing = false;
    });
  };

  return {
    /** 仅用于渲染的只读状态 */
    readonlyState: readonly(internalState) as DeepReadonly<Ref<T>>,
    /** 更新方法 */
    update
  };
}

export default LockedModel;
