import { DialogProps as ElDialogProps } from 'element-plus';
type DoneType = () => void;
type AlignType = 'start' | 'center' | 'end';
type IButtonType = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | '';

/* 排除冲突字段 */
type BaseDialogPropsOmit = Omit<ElDialogProps, 'beforeClose'>;

export interface CustomDialogProps extends BaseDialogPropsOmit {
  /* ======= CustomDialog 自定义props ======= */
  /** 是否显示底部栏 */
  showFooter?: boolean;
  /** 是否隐藏确认按钮 */
  hideConfirm?: boolean;
  /** 是否隐藏取消按钮 */
  hideCancel?: boolean;
  /** 确认按钮文本 */
  confirmText?: string;
  /** 确认按钮类型 */
  confirmType?: IButtonType;
  /** 确认按钮类名 */
  confirmClass?: string;
  /** 取消按钮文本 */
  cancelText?: string;
  /** 取消按钮类型 */
  cancelType?: IButtonType;
  /** 取消按钮类名 */
  cancelClass?: string;
  /** 确认按钮的回调 */
  confirm?: (done: DoneType) => void;
  /** 取消按钮的回调 */
  cancel?: (done: DoneType) => void;
  /** 是否禁用确认按钮 */
  disabledConfirm?: boolean | (() => boolean);
  /** 标题排列方式 */
  titleAlign?: AlignType;
  /** 底部栏排列方式 */
  footerAlign?: AlignType;
  /** 是否显示 loading */
  showLoading?: boolean;
  /** 弹窗最新宽度 */
  minWidth?: number | string;
  /** 关闭前的回调 */
  beforeClose?: (done: DoneType) => void;
  /** 开启前加载的回调 */
  loadData?: () => Promise<any>;
  /** 弹窗内部参数, 会传递给作用域插槽) */
  param?: Record<string, any>;
}

export type PartialCustomDialogProps = Partial<CustomDialogProps>;
