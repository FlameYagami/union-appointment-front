interface UseDelayLoadingOptions {
  /** 延迟时间，单位毫秒，默认 500ms */
  delay?: number;
  /** 最小加载时长，单位毫秒，默认 500ms */
  minDuration?: number;
  /** loading显示回调 */
  onStart?: () => void;
  /** loading隐藏回调 */
  onStop?: () => void;
}

/**
 * 延迟加载
 * @param {UseDelayLoadingOptions} options 延迟加载选项
 */
export function useDelayLoading(options: UseDelayLoadingOptions) {
  const { delay = 500, minDuration = 500, onStart, onStop } = options || {};
  const isLoading = ref(false);
  const loading = computed(() => isLoading.value);

  let showTimer: any = null;
  let hideTimer: any = null;
  let showStart = 0;

  const clearTimers = () => {
    if (showTimer) {
      clearTimeout(showTimer);
      showTimer = null;
    }
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
  };

  const start = (() => {
    return !delay && !minDuration
      ? () => {
          isLoading.value = true;
        }
      : () => {
          // 若loading已显示 则直接返回
          if (isLoading.value) {
            // 若loading已显示 且 存在隐藏定时器 则清除隐藏定时器
            if (hideTimer) {
              clearTimeout(hideTimer);
              hideTimer = null;
            }
            return;
          }

          clearTimers();

          showTimer = setTimeout(() => {
            isLoading.value = true;
            showStart = Date.now();
            showTimer = null;
          }, delay);
        };
  })();

  const stop = (() => {
    return !delay && !minDuration
      ? () => {
          isLoading.value = false;
        }
      : () => {
          // 若loading未显示 则直接返回
          if (!isLoading.value) {
            // 若loading未显示 且 存在显示定时器 则清除显示定时器
            if (showTimer) {
              clearTimeout(showTimer);
              showTimer = null;
            }
            return;
          }

          /* 计算剩余时间 */
          const remain = minDuration - Date.now() + showStart;

          if (remain > 0) {
            hideTimer && clearTimeout(hideTimer);
            hideTimer = setTimeout(() => {
              isLoading.value = false;
              hideTimer = null;
            }, remain);
          } else {
            isLoading.value = false;
          }
        };
  })();

  /**
   * 泛型支持的执行包装器
   * 自动处理 start 和 stop，支持异步任务
   */
  async function runLoading<T>(task: () => Promise<T> | T): Promise<T> {
    try {
      start();
      return await task();
    } finally {
      stop();
    }
  }

  (typeof onStart === 'function' || typeof onStop === 'function') &&
    watch(
      isLoading,
      (val) => {
        val ? onStart?.() : onStop?.();
      },
      { immediate: false }
    );

  /**
   * 确保组件卸载或作用域销毁时自动清理定时器
   * 使用 onScopeDispose。它比 onUnmounted 更通用，
   * 因为它不仅支持组件，还支持在 Pinia 或其他非组件 Setup 作用域中使用，
   */
  onScopeDispose(() => {
    clearTimers();
  });

  return { loading, start, stop, runLoading };
}
