import { QuestionFilled } from '@element-plus/icons-vue';
import { ElTooltip } from 'element-plus';
import { render } from 'vue';

import { passwordSpecialChar } from '@/utils/validate.js';

export const vPasswordTip = {
  updated(el, binding, vnode) {
    if (vnode.props.ref_key !== 'formItemRef') {
      console.error('v-password-tip 指令只能用于 ElFormItem 组件上');
      return;
    }

    const formItemLabel = el.querySelector('.el-form-item__label');

    if (!formItemLabel) {
      console.error('v-password-tip 指令未找到 el-form-item__label 元素');
      return;
    }

    if (el._tipContainer) return;

    const tooltipVnode = h(
      ElTooltip,
      {
        showAfter: 300,
        trigger: 'hover',
        placement: 'top'
      },
      {
        default: () => h(QuestionFilled),
        content: () => {
          return [
            '特殊字符仅包含:',
            h(
              'b',
              { style: { fontSize: '14px', marginLeft: '4px', letterSpacing: '4px' } },
              passwordSpecialChar.split('').reverse().join('')
            )
          ];
        }
      }
    );
    tooltipVnode.appContext = vnode.children?.[0]?.component?.appContext;

    const tipContainer = document.createElement('i');
    Object.assign(tipContainer.style, {
      fontSize: '16px',
      height: '16px',
      width: '16px',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: '1px'
    });

    render(tooltipVnode, tipContainer);

    formItemLabel.appendChild(tipContainer);

    el._tipContainer = tipContainer;
  },
  unmounted(el) {
    // 卸载时清理，防止内存泄漏
    if (el._tipContainer) {
      render(null, el._tipContainer);
    }
  }
};
