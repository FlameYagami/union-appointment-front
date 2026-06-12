/**
 * props的属性 是否使用了 v-model
 */
export function _useVModelDetector() {
  const instance = getCurrentInstance();
  if (!instance) {
    throw new Error(`【useVModelDetector】必须在【<script setup></script>】 顶层, 或者【组件生命周期】的顶层使用`);
  }

  /**
   * 检测props属性是否使用了 v-model
   * @param propName v-model 的参数名，例如 'modelValue'、'title'
   * @returns boolean 是否使用了 v-model
   */
  const detector = (propName: string) => typeof instance.vnode.props?.[`onUpdate:${propName}`] === 'function';

  return detector;
}
