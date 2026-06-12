export const vBatchDisabledForm = {
  // 同时监听 mounted 和 updated，确保初始化和数据变化时都能生效
  mounted(el, binding) {
    updateFormDisabledState(el, binding);
  },
  updated(el, binding) {
    updateFormDisabledState(el, binding);
  }
};

const DISABLED_CLASS_SELECTOR = `.el-input, .el-select__wrapper, .el-textarea, .el-checkbox, .el-radio, .el-checkbox__input, .el-radio__input`;

function updateFormDisabledState(el, binding) {
  const { fields = [], disabled = true, key = '' } = binding.value || {};

  // 1. 获取所有的 el-form-item 节点
  const items = el.querySelectorAll('.el-form-item');

  items.forEach((item) => {
    // 2. 核心黑科技：从 DOM 元素的 Vue 实例中获取 prop 属性
    // 在 Vue3 中，可以通过 __vueParentComponent 获取组件实例
    const vnode = item.__vueParentComponent;

    const propName = vnode?.props?.prop;

    if (propName && fields.includes(propName)) {
      // 3. 寻找内部需要禁用的原生元素
      const inputs = item.querySelectorAll('input, textarea, select');
      // 4. 寻找 Element Plus 的组件外层容器（用于切换样式）
      const components = item.querySelectorAll(DISABLED_CLASS_SELECTOR);

      const selectWappers = item.querySelectorAll('.el-select');

      inputs.forEach((input) => {
        disabled ? input.setAttribute('disabled', 'disabled') : input.removeAttribute('disabled');
      });

      components.forEach((comp) => {
        disabled ? comp.classList.add('is-disabled') : comp.classList.remove('is-disabled');
      });

      selectWappers.forEach((comp) => {
        disabled ? comp.classList.add('is-disabled') : comp.classList.remove('is-disabled');
        comp.style.pointerEvents = 'none';
      });
    }
  });
}
