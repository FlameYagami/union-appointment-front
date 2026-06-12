import { throttleHandler } from '@/utils/tool/tool.js';

const defaultOpt = {
  triggerDelay: 1000
};
/**
 * 鼠标移入元素触发回调函数
 * @param {Function} callback - 满足悬浮条件时的回调函数
 * @param {String} selector - 需要监听的元素的选择器
 * @param {Object?} options - 配置项
 * @param {HTMLElement | Ref<HTMLElement>?} options.targetRef - 绑定事件的元素
 * @param {Number?} options.triggerDelay - 触发的延时
 */
const useEleHover = (callback, selector, options) => {
  if (!(callback instanceof Function)) {
    throw TypeError('callback 必须为函数');
  }

  if (!selector) {
    throw TypeError('selector 不能为空');
  } else if (typeof selector !== 'string') {
    throw TypeError('selector 必须为字符串');
  }

  const { targetRef, triggerDelay } = { ...defaultOpt, ...(options || {}) };
  const el = toValue(targetRef);
  let currentElement = null;
  const delay = 0;
  const handleMouseover = throttleHandler((e) => {
    // currentElement 存在，说明当前元素触发过mouseover，所以忽略此次事件
    if (currentElement) return;
    const target = e.target.closest(selector);
    // target 不存在，说明当前元素不是需要触发的元素，所以忽略此次事件
    if (!target) return;
    currentElement = target;
    hoverStart(target);
  }, delay);

  const handleMouseout = throttleHandler((e) => {
    // currentElement 不存在，说明当前元素没有触发过mouseover，所以忽略此次事件
    if (!currentElement) return;
    // mouseout 事件中 前往的元素
    const relatedTarget = e.relatedTarget;
    // relatedTarget 等于 currentElement 或者 currentElement 的子元素，说明鼠标并未移出当前元素，所以忽略此次事件
    if (relatedTarget === currentElement || currentElement.contains(relatedTarget)) return;
    currentElement = null;
    hoverEnd();
  }, delay);

  let handler = null;

  const hoverStart = (target) => {
    handler = setTimeout(() => {
      callback(target);
      handler = null;
    }, triggerDelay);
  };

  const hoverEnd = () => {
    if (!!handler) {
      clearTimeout(handler);
      handler = null;
    }
  };

  if (el instanceof HTMLElement) {
    useEventListener(el, 'mouseover', handleMouseover);
    useEventListener(el, 'mouseout', handleMouseout);
  }

  return { handleMouseover, handleMouseout };
};

export default useEleHover;
