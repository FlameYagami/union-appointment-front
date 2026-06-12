import { useRender } from '@/hooks/useConfigurableForms/renderHelper.js';

/**
 * 可配置表单
 * @param {Ref<Record<string, any>>} formModel - 表单模型
 * @param {useConfigurableFormsOptions} options - 其他选项
 */
export function useConfigurableForms(formModel, options) {
  const { comName, configList, isReturnComponent = true } = options || {};
  const { RENDER, handleFieldPath } = useRender(formModel);

  let Com = null;

  if (isReturnComponent && comName && configList?.length > 0) {
    const { renderForm } = RENDER;

    const _comName = comName || Symbol('ConfigurableFormComponent');

    Com = defineComponent({
      name: _comName,
      render() {
        return renderForm(configList);
      }
    });
  }

  /** 返回可配置表单渲染函数 */
  return { ...RENDER, handleFieldPath, component: Com };
}
