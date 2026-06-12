/**
 * 处理值的修饰符
 * @param value 值
 * @param {{trim?: boolean; number?: boolean}} modifiers 修饰符
 * @returns {*}
 */
export function withModifiers(value, modifiers = {}) {
  let val = value;
  if (modifiers.trim) val = val.trim();
  if (modifiers.number) val = val === '' ? '' : Number(val);
  return val;
}

/**
 * 解析选项
 * @param {FormRenderConfig} formRenderConfig
 * @returns {{opts: ComputedRef<FormRenderConfig.options>, optRender: Record<string, FormRenderConfig[]>}}
 */
export function resolveOptions(formRenderConfig) {
  const { options, formatOptions, optionRender } = formRenderConfig;
  const _getOpts = typeof formatOptions === 'function' ? () => formatOptions(options) : () => toValue(options);
  const opts = computed(() => _getOpts());
  const optRender =
    typeof optionRender === 'function' ? Reflect.apply(optionRender, formRenderConfig, []) : optionRender;

  return { opts, optRender };
}

/**
 * 处理字段路径，返回最后一个键和父对象
 * @param fieldPath 字段路径
 * @param rootModel - 根模型
 * @returns {{lastKey, fieldParent}}
 */
export function resolveFiledPath(fieldPath, rootModel) {
  let lastKey = fieldPath,
    fieldParent = toValue(rootModel);
  if (fieldPath.includes('.')) {
    const keys = fieldPath.split('.');
    lastKey = keys.pop();
    fieldParent = keys.reduce((a, k) => a[k], toValue(rootModel));
  }

  return { lastKey, fieldParent };
}

export function resolveRenderConfig(formRenderConfig) {
  // const { type } = formRenderConfig;
  // if (!['checkbox-group', 'radio-group', 'select'].includes(type)) {
  //   if (Object.prototype.hasOwnProperty.call(formRenderConfig, 'optionProps')) delete formRenderConfig.optionProps;
  // }
  return formRenderConfig;
}

/**
 * 配置映射转列表
 * @param {Record<string, FormRenderConfig>} configMap
 * @param {string[]} noRenderList
 * @param {(key: string, config:FormRenderConfig ) => void} mapToListCallback
 * @returns {FormRenderConfig[]}
 */
export function configMapToList(configMap, noRenderList, mapToListCallback) {
  const formRenderConfigList = [];
  for (const key in configMap) {
    const config = typeof configMap[key] === 'function' ? configMap[key]() : configMap[key];
    if (typeof mapToListCallback === 'function') mapToListCallback(key, config);
    if (noRenderList.includes(key)) continue;
    formRenderConfigList.push(config);
  }

  return formRenderConfigList;
}
