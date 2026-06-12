type AlignType = 'right' | 'center' | 'left';

interface DictType {
  label: string;
  value: string;
  disabled?: boolean;
}

interface ExportConfig {
  width?: number;
}

/**
 * 自定义表格列配置
 */
interface CustomTableColumn {
  /** 列标题 */
  label: string;
  /** 列名，对应数据对象的属性名 */
  prop: string;
  /** 是否隐藏列 */
  hide?: boolean;
  /** 单元格对齐方式 */
  align?: AlignType;
  /** 单元格对齐方式 */
  fixed?: boolean | 'right' | 'left';
  /** 表头单元格对齐方式 */
  headerAlign?: AlignType;
  /** 列宽 */
  width?: number;
  /** 最小列宽 */
  minWidth?: number;
  /** 链接点击事件 */
  clickHandler?: (event: { row: object }) => void;
  /** 字典选项 */
  dictOptions?: DictType[];
  /** 空值显示的文本 */
  emptyText?: string;
  /** 格式化值方法 */
  format?: (row: object) => string | number;
  /** 复合列 */
  children?: CustomTableColumn[];
  /** 导出配置 */
  exportConfig?: ExportConfig;
  /** 渲染表头单元格 */
  renderHeaderCell?: (scope: ColumnDefaultSlotScope, column: CustomTableColumn) => VNode | null | string | number;
  /** 渲染单元格 */
  renderCell?: (scope: ColumnDefaultSlotScope, column: CustomTableColumn) => VNode | null | string | number;
}

/** 从列配置数组中提取所有的prop属性名 */
type ExtractProps<T extends CustomTableColumn[]> = T[number]['prop'];

/** 根据提取的属性名创建对象类型 */
type TableRowType<T extends CustomTableColumn[]> = Record<ExtractProps<T>, any>;

/** 最终的表格数据类型（对象数组） */
type DataListType<T extends CustomTableColumn[]> = TableRowType<T>[];

/**
 * 自定义表格列配置
 */
declare type CustomTableColumnType = CustomTableColumn[];

declare interface QueryParamsType {
  pageNum?: number;
  pageSize?: number;

  [propName: string]: string;
}

export interface UseCustomTableParamType {
  /** 表格列配置 */
  columns: CustomTableColumnType;
  /** 表格操作列配置 */
  operateBtnConfig?: CtTableOperateBtnType[];
  /** 获取数据的api方法 */
  apiGetList: (params: QueryParamsType) => Promise<{ code: number; data: DataListType; msg: string; total: number }>;
  /** 列表数据 */
  dataList?: DataListType;
  /** 列表查询参数 */
  queryParams: Ref<QueryParamsType>;
  /** 加载状态 */
  loading?: boolean;
}

interface ColumnDefaultSlotScope {
  row: Record<string, any>;
  column: columnScope;
  $index: number;
  cellIndex: number;
  store: Record<string, any>;
  expanded: boolean;
  _self: Record<string, any>;
}

type DOMEventParameterTypes = {
  [K in keyof HTMLElementEventMap as `on${Capitalize<string & K>}`]: HTMLElementEventMap[K];
};

type DOMEventCallbackMap = {
  [K in keyof HTMLElementEventMap as `on${Capitalize<string & K>}`]?: (
    scope: ColumnDefaultSlotScope,
    event: HTMLElementEventMap[K]
  ) => void;
};

const operateBtnType = ['primary', 'success', 'warning', 'info', 'danger', 'default'] as const;
type OperateBtnType = (typeof operateBtnType)[number];

/**
 * 表格操作列按钮配置
 */
export type CtTableOperateBtnType = {
  /** 操作按钮文本 */
  text: string;
  /** 操作按钮图标 */
  icon?: string;
  /** 操作按钮的class */
  className?: string | ((scope: ColumnDefaultSlotScope) => string);
  /** 操作按钮的类型 */
  type?: OperateBtnType;
  /** 操作按钮的权限(只对权限数组做 "逻辑或" 判段, 即只要有一个权限就显示) */
  permissions?: string[];
  /** 操作按钮的显示控制函数 */
  vIf?: (scope: ColumnDefaultSlotScope) => boolean;
  /** 操作按钮禁用 */
  disabled?: ((scope: ColumnDefaultSlotScope) => boolean) | boolean;
  /** 操作按钮禁用时是 允许鼠标事件触发 */
  mouseOnDisabled?: (scope: ColumnDefaultSlotScope) => boolean;
} & DOMEventCallbackMap;
