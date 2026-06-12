import { $moment } from '@/plugin/tool.js';
import { debounceHandler, throttleHandler } from '@/utils/tool/tool.js';

const eventMap = new Map();

/**
 * 事件节流指令
 *
 * 示例
 * v-throttle.delay="{event: 'click', handler: testLog, delay: 1000}"
 * v-throttle.delay="testLog"
 * 修饰符 delay {Boolean}是否延迟执行
 * 绑定值 event {String} 事件名
 * 绑定值 handler {Function} 事件处理函数
 * 绑定值 delay {Number} 节流时间
 */
export const eventThrottle = {
  mounted(el, binding) {
    const { eventName, delayTime, handler } = initValue(binding);

    // 是否延迟执行
    const delayed = binding.modifiers.delay;

    // 将事件名称及事件处理函数 存储到eventMap中便于在销毁前移除事件监听
    el.dataset.event = eventName;
    el.dataset.eventMapKey = $moment().valueOf() + Math.random().toString().substring(2);
    eventMap.set(el.dataset.eventMapKey, throttleHandler(handler, delayTime, delayed));
    // 添加事件
    el.addEventListener(eventName, eventMap.get(el.dataset.eventMapKey));
  },
  beforeUnmount(el) {
    el.removeEventListener(el.dataset.event, eventMap.get(el.dataset.eventMapKey));
    eventMap.delete(el.dataset.eventMapKey);
  }
};

/**
 * 事件防抖指令
 *
 * 示例
 * v-debounce.immediate="{event: 'click', handler: testLog, delay: 1000}"
 * v-debounce.immediate="testLog"
 * 修饰符 immediate {Boolean} 是否立即执行
 * 绑定值 event {String} 事件名
 * 绑定值 handler {Function} 事件处理函数
 * 绑定值 delay {Number} 节流时间
 */
export const eventDebounce = {
  mounted(el, binding) {
    const { eventName, delayTime, handler } = initValue(binding, 500);
    // 是否立即执行
    const immediate = binding.modifiers.immediate;

    // 将事件名称及事件处理函数 存储到eventMap中便于在销毁前移除事件监听
    el.dataset.event = eventName;
    el.dataset.eventMapKey = $moment().valueOf() + Math.random().toString().substring(2);
    eventMap.set(el.dataset.eventMapKey, debounceHandler(handler, delayTime, immediate));
    // 添加事件
    el.addEventListener(eventName, eventMap.get(el.dataset.eventMapKey));
  },
  beforeUnmount(el) {
    el.removeEventListener(el.dataset.event, eventMap.get(el.dataset.eventMapKey));
    eventMap.delete(el.dataset.eventMapKey);
  }
};

/**
 * 初始化值
 * @param binding
 * @param defaultDelayTime
 * @returns {{handler, eventName: string, delayTime: number}}
 */
function initValue(binding, defaultDelayTime = 2000) {
  let eventName,
    delayTime = defaultDelayTime,
    handler;
  if (typeof binding.value === 'function') {
    eventName = 'click';
    handler = binding.value;
  } else {
    eventName = binding.value.event || 'click';
    handler = binding.value.handler;
    if (delayTime === 0 || !!delayTime) {
      delayTime = binding.value.delay;
    }
  }
  return {
    eventName,
    delayTime,
    handler
  };
}
