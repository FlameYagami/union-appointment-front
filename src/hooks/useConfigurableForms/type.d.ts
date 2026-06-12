type OptionRender = Record<string, FormRenderConfig[]> | (() => Record<string, FormRenderConfig[]>);

interface Option {
  label: string;
  value: string;
  [key: string]: any;
}

type FormType =
  | 'checkbox'
  | 'checkbox-group'
  | 'radio'
  | 'radio-group'
  | 'select'
  | 'input'
  | 'number'
  | 'date-picker'
  | 'date-range-picker';

/**
 * @description 表单渲染配置
 */
declare interface FormRenderConfig {
  /** 字段名 */
  field: string;
  /** 标签 */
  label?: string;
  /** 标签提示 */
  labelTip?: string;
  /** 编码 */
  code?: string;
  /** 类型 */
  type?: FormType;
  /** 互斥数组 */
  mutexArr?: string[];
  /** 选项 */
  options?: Option[];
  /** 选项格式化函数 */
  formatOptions?: (options: Option[]) => Option[];
  /** 选项渲染映射 */
  optionRender?: OptionRender;
  /** 选项属性（只能用于 ElRadioGroup 下的 ElRadio/ElCheckGroup 下的 ElCheckbox/ElSelect 下的 ElOption） */
  optionProps?: Record<string, any>;
  /** 表单组件属性 */
  formComProps?: Record<string, any>;
  /** 表单组件属性 */
  formComSlots?: Record<string, (scope: any) => VNode>;
  /** ElFormItem组件属性 */
  formItemProps?: Record<string, any>;
  /** ElFormItem组件插槽 */
  formItemSlot?: Record<string, (scope: any) => VNode>;
  /** 是否隐藏标签 */
  hideLabel?: boolean;
  /** 是否显示 */
  vIf?: () => boolean;
  /** 自定义渲染函数 */
  render?: (formRenderConfig: FormRenderConfig, RENDER: object) => VNode;
}

/**
 * @description 可配置表单选项
 */
declare interface useConfigurableFormsOptions {
  /** 组件名称 */
  comName: string;
  /** 表单渲染配置列表 */
  configList: FormRenderConfig[];
  /** 是否返回组件, 默认为 true */
  isReturnComponent?: boolean;
}
