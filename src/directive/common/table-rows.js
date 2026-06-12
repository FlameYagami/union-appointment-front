import { debounceHandler } from '@/utils/tool/tool.js';

const handlerMap = {};

/**
 * ElTable height 设置
 * v-table-rows="10" 最多显示10行数据 超过出现滚动条
 * v-table-rows="{min: 5, max: 10}" 最少显示5 最多显示10行数据 超过10行出现滚动条
 * @type {{updated(*, *, *): void}}
 */
export const tableRows = {
  updated(el, { value }, vnode) {
    if (!handlerMap[vnode.ctx.uid]) {
      handlerMap[vnode.ctx.uid] = debounceHandler(setTableHeight, 500);
    }
    handlerMap[vnode.ctx.uid](el, value, vnode);
  }
};

function setTableHeight(el, value, vnode) {
  let len = vnode.ctx.props.data.length;
  let min, max;
  if (value === undefined) {
    min = 0;
    max = 10;
  } else if (typeof value === 'number') {
    min = 0;
    max = len = len >= value ? value : len;
  } else if (Object.prototype.toString.call(value) === '[object Object]') {
    Object.keys(value).forEach((key) => {
      if (typeof value[key] !== 'number') {
        throw new Error(`${key} is not a number`);
      }
    });
    min = value.min;
    max = value.max;
  }

  if (len < min) len = min;
  if (len > max) len = max;
  el.style.height = `${(len + 1) * 40}px`;
}
