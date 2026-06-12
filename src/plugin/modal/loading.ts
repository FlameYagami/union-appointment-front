import { type LoadingOptions } from 'element-plus';
import { render } from 'vue';

import { svgLoading } from '@/assets/icons/loading.icon.js';
import CtButton from '@/components/CtButton/index.vue';
import config from '@/config/index.js';
import { $uuidV4 } from '@/plugin/tool.js';
import { debounceHandler } from '@/utils/tool/tool.js';
import { isObjectBy } from '@/utils/validate.js';

import type { LoadingInstance } from 'element-plus/es/components/loading/src/loading';

type ModalLoadingOptions = LoadingOptions & {
  /** 自定义 - loading实例的key */
  key?: string;
  /** 自定义 - 是否显示取消按钮 */
  showCancelButton?: boolean;
  /** 自定义 - 取消按钮文本 */
  cancelButtonText?: string;
  /** 自定义 - 取消按钮事件处理 */
  cancelButtonHandler?: (close: () => void, event?: MouseEvent) => void;
  /** 自定义 - 取消按钮显示延时（ms） */
  showCancelButtonDelay?: number;
  /** 自定义 - loading显示的最小时长（ms） */
  minDuration?: number;
  /** 自定义 - loading显示的延时（ms） */
  delay?: number;
};

/** 自定义loading实例 */
interface ModalLoadingInstance {
  /** ElLoading 实例 */
  instance: LoadingInstance;
  /** 取消按钮销毁函数 */
  destroyCancelButton: () => void;
  /** loading选项 */
  options: ModalLoadingOptions;
  /**
   * loading显示时间（时间戳）
   */
  showTime: number;
  /**
   * loading延时关闭定时器（用于最小显示时间）
   */
  loadingDelayTimer: NodeJS.Timeout | null;
  /**
   * loading延时开启定时器
   */
  startTimer?: NodeJS.Timeout;
}

const { loadingText } = config;

/** 存储普通loading相关数据 */
const loadingMap = new Map<string, ModalLoadingInstance>();

/** 存储全屏loading相关数据 */
let fullscreenLoadingInstance: ModalLoadingInstance | null = null;

const LOADING_SPINNER_SELECTOR = '.el-loading-spinner';
const LOADING_BUTTON_WRAPPER_SELECTOR = 'body > .loading-button-wrapper';

const DEF_OPTIONS: ModalLoadingOptions = {
  lock: true,
  body: true,
  svg: svgLoading,
  background: 'rgba(0, 0, 0, 0.5)',
  text: loadingText,
  cancelButtonText: '取消',
  customClass: 'modal-loading',
  showCancelButton: true,
  cancelButtonHandler: undefined,
  showCancelButtonDelay: 10000,
  minDuration: 500,
  delay: 500
};

/**
 * 打开loading 遮罩层
 * @param {ModalLoadingOptions | string} [content] loading 遮罩层选项
 */
function startLoading(content?: ModalLoadingOptions | string): () => void {
  const options: ModalLoadingOptions = resolveContent(content);

  /* 若全屏loading已存在 则直接返回关闭全屏loading函数; 若目标元素已存在普通loading 则直接返回关闭普通loading函数 */
  const existedInstance = options.fullscreen
    ? fullscreenLoadingInstance
    : Array.from(loadingMap.values()).find((item) => toValue(item.instance.target) === options.target);

  if (existedInstance) {
    if (existedInstance.loadingDelayTimer) {
      clearTimeout(existedInstance.loadingDelayTimer);
      existedInstance.loadingDelayTimer = null;
    }
    // 如果存在未执行的开启定时器，说明上一次调用还在等待中，保持原样或更新配置（这里选择保持原样）
    return () => closeLoading(existedInstance.options.key as string);
  }

  // 预先创建实例占位, 防止重复调用
  const modalLoadingInstance: ModalLoadingInstance = {
    options,
    showTime: 0,
    loadingDelayTimer: null,
    destroyCancelButton: () => {}
  } as ModalLoadingInstance;

  /* 存储loading相关数据 */
  options.fullscreen
    ? (fullscreenLoadingInstance = modalLoadingInstance)
    : loadingMap.set(options.key as string, modalLoadingInstance);

  const initLoading = () => {
    modalLoadingInstance.showTime = Date.now();
    modalLoadingInstance.instance = ElLoading.service({
      ...options,
      closed: () => {
        modalLoadingInstance?.destroyCancelButton?.();
        typeof options.closed === 'function' && options.closed();
      }
    });

    /* 为loading实例添加key属性 */
    modalLoadingInstance.instance.$el.dataset.loadingKey = options.key as string;

    modalLoadingInstance.destroyCancelButton = options.showCancelButton
      ? handleShowCancelButton(modalLoadingInstance)
      : () => {};

    delete modalLoadingInstance.startTimer;
  };

  const { delay } = options;
  if (typeof delay === 'number' && delay > 0) {
    modalLoadingInstance.startTimer = setTimeout(initLoading, delay);
  } else {
    initLoading();
  }

  return () => closeLoading(options.key as string);
}

/**
 * 关闭遮罩层
 * @param {string} key loading 遮罩层key
 */
function closeLoading(key: string) {
  /* 关闭全屏loading */
  if (fullscreenLoadingInstance?.options?.key === key) {
    closeInstance(fullscreenLoadingInstance, () => {
      fullscreenLoadingInstance = null;
    });
    return;
  }

  /* 关闭非全屏loading */
  const loading = loadingMap.get(key);
  if (!loading) return;

  closeInstance(loading, () => {
    loadingMap.delete(key);
  });
}

/**
 * 统一关闭实例逻辑
 */
function closeInstance(loading: ModalLoadingInstance, cleanupFn: () => void) {
  // 如果还在延时开启阶段，直接取消定时器并清理
  if (loading.startTimer) {
    clearTimeout(loading.startTimer);
    cleanupFn();
    return;
  }

  // 如果实例已存在，走延时关闭逻辑
  if (loading.instance) {
    loadingDelayClose(loading, () => {
      loading.instance?.close();
      loading.destroyCancelButton?.();
      cleanupFn();
    });
  } else {
    // 理论上不应到达这里，但也清理掉
    cleanupFn();
  }
}

/**
 * 处理延时关闭loading的逻辑
 */
function loadingDelayClose(loadingInstance: ModalLoadingInstance, closeFn: () => void) {
  const { minDuration = 500 } = loadingInstance.options;
  const showTime = loadingInstance.showTime;
  // 剩余时长（ms）
  const remainTime = minDuration - (Date.now() - showTime);
  /* 若loading显示时间小于最小时长 则等待最小时长后关闭loading */
  remainTime > 0
    ? (loadingInstance.loadingDelayTimer = setTimeout(() => {
        closeFn();
        loadingInstance.loadingDelayTimer = null;
      }, remainTime))
    : closeFn();
}

/**
 * 处理显示取消按钮的逻辑
 */
function handleShowCancelButton(modalLoadingInstance: ModalLoadingInstance) {
  const { options, instance } = modalLoadingInstance;

  const { buttonBox, buttonContainer, destroyBtn } = createCancerButton(options);

  const stopResizeObserve = setStyle(buttonBox, buttonContainer, instance);

  const { showCancelButtonDelay } = options;

  /* 处理延时显示 */
  if (typeof showCancelButtonDelay === 'number' && showCancelButtonDelay > 0) {
    const rawDisplay = buttonContainer.style.display;
    buttonContainer.style.display = 'none';

    setTimeout(() => {
      buttonContainer.style.display = rawDisplay;
    }, showCancelButtonDelay);
  }

  return () => {
    try {
      stopResizeObserve();
      destroyBtn?.();
    } catch (err) {
      console.error('close cancel button error', err);
    }
  };
}

/**
 * 创建取消按钮
 * @param {ModalLoadingOptions} options
 */
function createCancerButton(options: ModalLoadingOptions): {
  buttonBox: HTMLDivElement;
  buttonContainer: HTMLDivElement;
  destroyBtn: () => void;
} {
  if (typeof options.cancelButtonHandler !== 'function') {
    if (!!options.cancelButtonHandler) console.error('cancelButtonHandler is not a function');

    /* 设置默认事件方法 关闭loading的函数 */
    options.cancelButtonHandler = (close: () => void) => {
      close();
    };
  }
  const { cancelButtonText, cancelButtonHandler, key } = options;

  /* 创建loading按钮容器 */
  let loadingButtonWrapper = document.querySelector(LOADING_BUTTON_WRAPPER_SELECTOR);
  if (!loadingButtonWrapper) {
    loadingButtonWrapper = document.createElement('div');
    loadingButtonWrapper.classList.add('loading-button-wrapper');

    /* 将loading按钮容器插入到body或指定目标元素中 */
    options.body
      ? document.body.appendChild(loadingButtonWrapper)
      : (options.target as HTMLElement)?.appendChild(loadingButtonWrapper);
  }

  /* 创建并插入取消按钮 */
  const buttonContainer = document.createElement('div');
  buttonContainer.classList.add('loading-button-container');
  buttonContainer.dataset.loadingCancelButton = `loading_${options.key}`;
  const buttonBox = document.createElement('div');
  buttonBox.classList.add('loading-button-box');
  buttonContainer.appendChild(buttonBox);
  loadingButtonWrapper.appendChild(buttonContainer);

  const cancerClick = (event: MouseEvent) => {
    cancelButtonHandler(() => {
      closeLoading(key as string);
      loadingButtonWrapper.remove();
    }, event);
  };

  /* 销毁取消按钮及其容器 */
  const destroyBtn = () => {
    render(null, buttonBox);
    buttonContainer?.remove();
    loadingButtonWrapper.children.length === 0 && loadingButtonWrapper?.remove();
  };

  const cancelButton = h(CtButton, { type: 'primary', onClick: cancerClick }, () => cancelButtonText);

  render(cancelButton, buttonBox);

  return { buttonBox, buttonContainer, destroyBtn };
}

/**
 * 设置取消按钮样式
 * @param {HTMLElement} buttonBox
 * @param {HTMLElement} buttonContainer
 * @param {LoadingInstance} instance
 * @returns {() => void}
 */
function setStyle(buttonBox: HTMLElement, buttonContainer: HTMLElement, instance: LoadingInstance): () => void {
  const targetEl = toValue(instance.target);
  const loadingEl = toValue(instance.$el);
  const loadingSpinnerEl = loadingEl.querySelector(LOADING_SPINNER_SELECTOR);

  const _setPos = debounceHandler(() => {
    const { top = 0, left = 0, width = 0, height = 0 } = targetEl.getBoundingClientRect() || {};
    Object.assign(buttonContainer.style, {
      position: 'fixed',
      top: `${top}px`,
      left: `${left}px`,
      width: `${width}px`,
      height: `${height}px`,
      pointerEvents: 'none'
    });

    Object.assign(loadingEl.style, {
      top: `${top}px`,
      left: `${left}px`,
      width: `${width}px`,
      height: `${height}px`
    });

    const loadingSpinnerRect = loadingSpinnerEl?.getBoundingClientRect();
    if (loadingSpinnerRect) {
      Object.assign(buttonBox.style, {
        transform: `translateY(${loadingSpinnerRect.bottom - top}px)`
      });
    }
  }, 100);
  const { stop: stopResizeObserve } = useResizeObserver(targetEl, () => {
    _setPos();
  });

  return stopResizeObserve;
}

/**
 * 解析loading 遮罩层选项
 * @description 解析loading 遮罩层选项
 * @param {ModalLoadingOptions | string} content
 * @returns {LoadingOptions}
 */
const resolveContent = (content?: ModalLoadingOptions | string): LoadingOptions => {
  const options: ModalLoadingOptions = {
    ...DEF_OPTIONS,
    key: $uuidV4()
  };

  /* 合并配置 */
  if (typeof content === 'string') {
    options.text = content;
  } else if (isObjectBy(content)) {
    Object.assign(options, content);
  }

  let target: HTMLElement;
  if (options.fullscreen) {
    target = document.body;
  } else if (typeof options.target === 'string') {
    target = document.querySelector<HTMLElement>(options.target) ?? document.body;
  } else {
    target = options.target || document.body;
  }

  /*
   * 若fullscreen = true 则target元素为document.body；
   * 若未设置fullscreen 或 fullscreen = false，则fullscreen会根据target是否为document.body，确定是否为全屏loading
   *  */
  const fullscreen = options.fullscreen || target === document.body;
  if (fullscreen) options.key = 'fullscreen_' + options.key;

  return {
    ...options,
    fullscreen,
    target
  };
};

export default {
  startLoading,
  closeLoading
};
