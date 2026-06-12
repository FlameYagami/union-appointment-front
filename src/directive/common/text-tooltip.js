/**
 * 显示判定逻辑:
 * 鼠标悬浮时，显示, 另外在使用了 auto 修饰符时 需要在判定内容是否溢出，如果内容溢出，则显示。
 * 鼠标移出时，隐藏。
 * 使用示例
 * v-text-tooltip
 * v-text-tooltip.auto.left/right/bottom/top
 */

import { ElTooltip } from 'element-plus';

import { isTextOverflow } from '@/utils/tool/tool.js';
import { isObjectBy } from '@/utils/validate.js';
/* 更新tooltip的方法 */
let updateTooltip = null;
const tooltipRootId = 'tooltip-container';
const elTooltipRef = ref(null);
const elTooltipVirtualRef = ref(null);
const elTooltipContent = ref('');
const showAfter = ref(300);
const placement = ref('top');

export default {
  mounted(el, binding) {
    if (binding.value?.disabled) return;
    const isAuto = binding.modifiers.auto;
    const tooltipProp = {
      content: el.innerText,
      showAfter: 300,
      placement: getPlacement(binding.modifiers)
    };
    if (typeof binding.value === 'string') {
      tooltipProp.content = binding.value;
    } else if (isObjectBy(binding.value)) {
      const config = binding.value;
      tooltipProp.content = config.content;
      tooltipProp.showAfter = config.showAfter;
    }
    // 处理鼠标悬浮事件
    const handleMouseEnter = (event) => {
      if (isAuto && !isOverflowX(el)) return;
      updateTooltip = setTimeout(() => {
        placement.value = tooltipProp.placement;
        elTooltipVirtualRef.value = el;
        elTooltipContent.value = tooltipProp.content;

        if (elTooltipRef.value.onOpen instanceof Function) {
          elTooltipRef.value.onOpen(event);
        }
        cancelUpdateTooltip();
      }, 100);
    };

    const handleBlur = (event) => {
      elTooltipRef.value.onClose(event);
      cancelUpdateTooltip();
    };

    // 处理鼠标移出事件
    const handleMouseLeave = (event) => {
      elTooltipRef.value.onClose(event);
      cancelUpdateTooltip();
    };

    _createTooltip();
    // 给元素绑定事件
    el.addEventListener('mouseenter', handleMouseEnter);
    el.addEventListener('mouseleave', handleMouseLeave);
    el.addEventListener('blur', handleBlur);
    el._handleMouseEnter = handleMouseEnter;
    el._handleMouseLeave = handleMouseLeave;
    el._handleBlur = handleBlur;
  },
  beforeUnmount(el) {
    el.removeEventListener('mouseenter', el._handleMouseEnter);
    el.removeEventListener('mouseleave', el._handleMouseLeave);
    el.removeEventListener('blur', el._handleBlur);
  }
};

/**
 * 创建tooltip
 */
function _createTooltip() {
  /* 判断是否有根元素，存在，中断执行 */
  const _tooltipRoot = document.querySelector(`#${tooltipRootId}`);
  if (_tooltipRoot) return;

  const tooltipRoot = document.createElement('div');
  tooltipRoot.id = tooltipRootId;
  const _tooltipVNode = defineComponent({
    name: 'CtTooltip',
    setup() {
      return () =>
        h(
          ElTooltip,
          {
            ref: elTooltipRef,
            virtualRef: elTooltipVirtualRef.value,
            virtualTriggering: true,
            trigger: 'hover',
            showAfter: showAfter.value,
            hideAfter: 0,
            placement: placement.value
          },
          {
            content: () =>
              h('span', { onMouseenter: onContentEnter, onMouseleave: onContentLeave }, elTooltipContent.value)
          }
        );
    }
  });

  const tooltipApp = createApp(_tooltipVNode);

  document.body.appendChild(tooltipRoot);
  tooltipApp.mount(`#${tooltipRootId}`);
}

function onContentEnter() {
  // elTooltipRef.value.onOpen();
  // cancelUpdateTooltip();
}

function onContentLeave() {
  // elTooltipRef.value.onClose();
  // cancelUpdateTooltip();
}

/**
 * 取消更新tooltip
 */
function cancelUpdateTooltip() {
  if (updateTooltip) {
    clearTimeout(updateTooltip);
    updateTooltip = null;
  }
}

/**
 * 是否有水平溢出
 * @param el
 * @returns {boolean}
 */
function isOverflowX(el) {
  const { overflowX } = isTextOverflow(el);
  return overflowX;
}

function getPlacement(modifiers) {
  return (
    (modifiers.top && 'top') ||
    (modifiers.right && 'right') ||
    (modifiers.bottom && 'bottom') ||
    (modifiers.left && 'left') ||
    'top'
  );
}
