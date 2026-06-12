import CtInputNumber from '@/components/CtInputNumber/index.vue';
import DateRangePicker from '@/components/DateRangePicker/index.vue';
import {
  resolveFiledPath,
  resolveOptions,
  resolveRenderConfig,
  withModifiers
} from '@/hooks/useConfigurableForms/utils.js';
import { useCtMutexCheckboxGroup } from '@/views/evaluate/colorectal/hooks/useCtMutexCheckboxGroup.js';

export function useRender(formModel) {
  /** 渲染处理器*/
  const RENDER = {
    h,
    renderForm,
    renderFormItem,
    renderInput,
    renderInputNumber,
    renderSelect,
    renderCheckbox,
    renderRadio,
    renderMutexCheckboxGroup,
    renderCheckboxGroup,
    renderRadioGroup,
    renderDatePicker,
    renderDateRangePicker,
    renderElFormItem
  };

  const UTILS = {
    handleFieldPath,
    withModifiers
  };

  const RENDER_MAP = {
    'checkbox-group': (formRenderConfig) => {
      const { mutexArr } = formRenderConfig;
      return Array.isArray(mutexArr)
        ? renderMutexCheckboxGroup(formRenderConfig)
        : renderCheckboxGroup(formRenderConfig);
    },
    'checkbox': (formRenderConfig) => renderCheckbox(formRenderConfig),
    'radio-group': (formRenderConfig) => renderRadioGroup(formRenderConfig),
    'radio': (formRenderConfig) => renderRadio(formRenderConfig),
    'input': (formRenderConfig) => renderInput(formRenderConfig),
    'number': (formRenderConfig) => renderInputNumber(formRenderConfig),
    'select': (formRenderConfig) => renderSelect(formRenderConfig),
    'date-picker': (formRenderConfig) => renderDatePicker(formRenderConfig),
    'date-range-picker': (formRenderConfig) => renderDateRangePicker(formRenderConfig)
  };

  function renderForm(configList) {
    return configList.map((item) => RENDER.renderFormItem(item)).filter(Boolean);
  }

  /**
   * Render Form Item
   * @param {FormRenderConfig} formRenderConfig
   * @returns {VNode}
   */
  function renderFormItem(formRenderConfig) {
    const { type, render } = resolveRenderConfig(formRenderConfig);

    if (typeof formRenderConfig.vIf === 'function' && !formRenderConfig.vIf(formRenderConfig)) return null;

    if (typeof render === 'function') return render(formRenderConfig, RENDER, UTILS);

    if (typeof RENDER_MAP[type] !== 'function') {
      console.error(`Unsupported form item type: ${type} by field: ${formRenderConfig.field}`);
      return null;
    }

    return RENDER_MAP[type](formRenderConfig);
  }

  /**
   * Render Input
   * @param {FormRenderConfig} formRenderConfig
   * @returns {VNode}
   */
  function renderInput(formRenderConfig) {
    const { field, formComProps = {}, formComSlots } = resolveRenderConfig(formRenderConfig);
    const { lastKey, fieldParent } = handleFieldPath(field);

    return renderElFormItem(formRenderConfig, () =>
      h(
        ElInput,
        {
          modelValue: fieldParent[lastKey],
          'onUpdate:modelValue': (val) => (fieldParent[lastKey] = withModifiers(val, { trim: true })),
          placeholder: '请输入',
          clearable: true,
          showWordLimit: true,
          ...formComProps
        },
        formComSlots
      )
    );
  }

  /**
   * Render Input Number
   * @param {FormRenderConfig} formRenderConfig
   * @returns {VNode}
   */
  function renderInputNumber(formRenderConfig) {
    const { field, formComProps = {}, formComSlots } = resolveRenderConfig(formRenderConfig);
    const { lastKey, fieldParent } = handleFieldPath(field);

    return renderElFormItem(formRenderConfig, () =>
      h(
        CtInputNumber,
        {
          modelValue: fieldParent[lastKey],
          'onUpdate:modelValue': (val) => (fieldParent[lastKey] = val),
          placeholder: '请输入',
          clearable: true,
          ...formComProps
        },
        formComSlots
      )
    );
  }

  /**
   * Render Select
   * @param {FormRenderConfig} formRenderConfig
   * @returns {VNode}
   */
  function renderSelect(formRenderConfig) {
    const { field, optionProps = {}, formComProps = {}, formComSlots = {} } = resolveRenderConfig(formRenderConfig);
    const { opts, optRender } = resolveOptions(formRenderConfig);
    const { lastKey, fieldParent } = handleFieldPath(field);

    return renderElFormItem(formRenderConfig, () =>
      h(
        ElSelect,
        {
          modelValue: fieldParent[lastKey],
          'onUpdate:modelValue': (val) => (fieldParent[lastKey] = val),
          placeholder: '请选择',
          clearable: true,
          filterable: true,
          ...formComProps
        },
        {
          default: () => {
            return (toValue(opts) || []).map((opt) => {
              const configs = optRender?.[opt.value];
              const optSlot =
                configs?.length > 0
                  ? {
                      default: () => {
                        return configs
                          .map((c) => (typeof c?.render === 'function' ? c.render(c, RENDER, UTILS) : null))
                          .filter(Boolean);
                      }
                    }
                  : null;

              return h(
                ElOption,
                { label: opt.label, value: opt.value, disabled: opt.disabled, key: opt.value, ...optionProps },
                optSlot
              );
            });
          },
          ...formComSlots
        }
      )
    );
  }

  /**
   * Render Checkbox
   * @param {FormRenderConfig} formRenderConfig
   * @returns {VNode}
   */
  function renderCheckbox(formRenderConfig) {
    const { formComProps = {}, formComSlots } = resolveRenderConfig(formRenderConfig);
    const slots =
      typeof formComSlots?.default === 'function' ? { default: () => formComSlots.default(formComProps) } : null;
    return h(ElCheckbox, formComProps, slots);
  }

  /**
   * Render Radio
   * @param {FormRenderConfig} formRenderConfig
   * @returns {VNode}
   */
  function renderRadio(formRenderConfig) {
    const { formComProps = {}, formComSlots } = resolveRenderConfig(formRenderConfig);

    const slots =
      typeof formComSlots?.default === 'function' ? { default: () => formComSlots.default(formComProps) } : null;

    return h(ElRadio, formComProps, slots);
  }

  /**
   * Render Mutex Checkbox Group
   * @param {FormRenderConfig} formRenderConfig
   * @returns {VNode}
   */
  function renderMutexCheckboxGroup(formRenderConfig) {
    const { CtMutexCheckboxGroup } = useCtMutexCheckboxGroup();
    const { field, mutexArr, optionProps = {}, formComProps = {} } = resolveRenderConfig(formRenderConfig);
    const { opts, optRender } = resolveOptions(formRenderConfig);
    const slot = {};

    if (optRender) {
      Object.entries(optRender).forEach(([key, configs]) => {
        slot[`opt-${key}`] = ({ checkboxProps = {} }) => {
          const _key = checkboxProps.key;
          const _checkboxProps = { ...checkboxProps };
          delete _checkboxProps.key;
          return configs?.length > 0
            ? h(
                'span',
                { key: _key || key },
                configs
                  .map((config) => {
                    const _args = { ...config };
                    if (config.type === 'checkbox' || typeof config.render === 'function') {
                      _args.formComProps = { ...(config.formComProps || {}), ...optionProps, ..._checkboxProps };
                    }
                    return renderFormItem(_args);
                  })
                  .filter(Boolean)
              )
            : h(ElCheckbox, { ..._checkboxProps, key: _key || key });
        };
      });
    }

    const { lastKey, fieldParent } = handleFieldPath(field);

    return renderElFormItem(formRenderConfig, () =>
      h(
        CtMutexCheckboxGroup,
        {
          modelValue: fieldParent[lastKey],
          'onUpdate:modelValue': (val) => (fieldParent[lastKey] = val),
          options: opts.value,
          mutexArr: mutexArr,
          ...formComProps,
          checkboxProps: optionProps
        },
        slot
      )
    );
  }

  /**
   * Render Radio Group
   * @param {FormRenderConfig} formRenderConfig
   * @returns {VNode}
   */
  function renderCheckboxGroup(formRenderConfig) {
    const { field, optionProps = {}, formComProps = {} } = resolveRenderConfig(formRenderConfig);
    const { opts, optRender } = resolveOptions(formRenderConfig);

    const slot = {
      default: () => {
        return toValue(opts).map((opt) => {
          const configs = optRender?.[opt.value];
          const _checkboxProps = { label: opt.label, value: opt.value, disabled: opt.disabled };
          return configs?.length > 0
            ? h(
                'span',
                { key: opt.value },
                configs
                  .map((config) => {
                    const _args = { ...config };
                    if (config.type === 'checkbox' || typeof config.render === 'function') {
                      _args.formComProps = { ...(config.formComProps || {}), ...optionProps, ..._checkboxProps };
                    }
                    return renderFormItem(_args);
                  })
                  .filter(Boolean)
              )
            : h(ElCheckbox, { ...optionProps, ..._checkboxProps, key: opt.value });
        });
      }
    };

    const { lastKey, fieldParent } = handleFieldPath(field);

    return renderElFormItem(formRenderConfig, () =>
      h(
        ElCheckboxGroup,
        {
          modelValue: fieldParent[lastKey],
          'onUpdate:modelValue': (val) => (fieldParent[lastKey] = val),
          ...formComProps
        },
        slot
      )
    );
  }

  /**
   * Render Radio Group
   * @param {FormRenderConfig} formRenderConfig
   * @returns {VNode}
   */
  function renderRadioGroup(formRenderConfig) {
    const { field, optionProps = {}, formComProps = {} } = resolveRenderConfig(formRenderConfig);
    const { opts, optRender } = resolveOptions(formRenderConfig);

    const slot = {
      default: () => {
        return toValue(opts).map((opt) => {
          const configs = optRender?.[opt.value];
          const _radioProps = { label: opt.label, value: opt.value, disabled: opt.disabled };
          return configs?.length > 0
            ? h(
                'span',
                { key: opt.value },
                configs
                  .map((config) => {
                    const _args = { ...config };
                    if (config.type === 'radio' || typeof config.render === 'function') {
                      _args.formComProps = { ...(config.formComProps || {}), ...optionProps, ..._radioProps };
                    }
                    return renderFormItem(_args);
                  })
                  .filter(Boolean)
              )
            : h(ElRadio, { ...optionProps, key: opt.value, ..._radioProps });
        });
      }
    };

    const { lastKey, fieldParent } = handleFieldPath(field);

    return renderElFormItem(formRenderConfig, () =>
      h(
        ElRadioGroup,
        {
          modelValue: fieldParent[lastKey],
          'onUpdate:modelValue': (val) => (fieldParent[lastKey] = val),
          ...formComProps
        },
        slot
      )
    );
  }

  /** Render Date Picker
   * @param {FormRenderConfig} formRenderConfig
   * @returns {VNode}
   */
  function renderDatePicker(formRenderConfig) {
    const { field, formComProps = {}, formComSlots } = resolveRenderConfig(formRenderConfig);
    const { lastKey, fieldParent } = handleFieldPath(field);

    return renderElFormItem(formRenderConfig, () =>
      h(
        ElDatePicker,
        {
          modelValue: fieldParent[lastKey],
          'onUpdate:modelValue': (val) => (fieldParent[lastKey] = val),
          placeholder: '请选择日期',
          clearable: true,
          ...formComProps
        },
        formComSlots
      )
    );
  }

  /** Render Date Range Picker
   * @param {FormRenderConfig} formRenderConfig
   * @returns {VNode}
   */
  function renderDateRangePicker(formRenderConfig) {
    const { field, formComProps = {}, formComSlots } = resolveRenderConfig(formRenderConfig);
    const [startField, endField] = field.split(',');
    const { lastKey: startLastKey, fieldParent: startFieldParent } = handleFieldPath(startField);
    const { lastKey: endLastKey, fieldParent: endFieldParent } = handleFieldPath(endField);

    return renderElFormItem(formRenderConfig, () =>
      h(
        DateRangePicker,
        {
          startTime: startFieldParent[startLastKey],
          endTime: endFieldParent[endLastKey],
          'onUpdate:startTime': (val) => {
            startFieldParent[startLastKey] = val;
          },
          'onUpdate:endTime': (val) => {
            endFieldParent[endLastKey] = val;
          },
          startTimeAlias: startField,
          endTimeAlias: endField,
          clearable: true,
          ...formComProps
        },
        formComSlots
      )
    );
  }

  /**
   * Render El Form Item
   * @param {FormRenderConfig} formRenderConfig
   * @param {() => VNode} defaultSlot - formItem默认插槽
   * @returns {VNode}
   */
  function renderElFormItem(formRenderConfig, defaultSlot) {
    const {
      field,
      label,
      code,
      hideLabel,
      formItemProps = {},
      formItemSlot = {}
    } = resolveRenderConfig(formRenderConfig);

    /** 合并默认插槽和其他插槽
     * @type {Record<string, (...reset?: any[]) => VNode | VNode[]>}
     * */
    const itemSlot = { ...formItemSlot };
    if (typeof defaultSlot === 'function') itemSlot.default = defaultSlot;
    if (typeof formItemSlot.default === 'function') {
      itemSlot.default = formItemSlot.default(defaultSlot?.());
    }

    const _label = typeof label === 'function' ? label() : toValue(label);

    const _formItemProps = { prop: field };
    if (!hideLabel) _formItemProps.label = code ? `${code}.${_label}` : _label;
    return h(ElFormItem, { ..._formItemProps, ...formItemProps }, itemSlot);
  }

  /**
   * 处理字段路径，返回最后一个键和父对象
   * @param fieldPath 字段路径
   * @param model 模型对象，默认值为 formModel
   * @returns {{lastKey, fieldParent}}
   */
  function handleFieldPath(fieldPath, model = formModel) {
    return resolveFiledPath(fieldPath, model);
  }

  return {
    RENDER,
    handleFieldPath
  };
}
