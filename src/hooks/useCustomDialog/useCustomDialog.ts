import CustomDialog from '@/components/CustomDialog/index.vue';
import { PartialCustomDialogProps } from '@/components/CustomDialog/types/ct-dialog';
import { mountAnywhere } from '@/plugin/mountAnywhere';
import { $uuidV4 } from '@/plugin/tool.js';
import { validateUtils } from '@/utils/validateUtils/index.js';

import type { Reactive } from '@vue/runtime-dom';
import type { ComponentInternalInstance } from 'vue';

type DialogContent = (contentRef: Ref<null>) => VNode | string;
type CurInstance = () => ComponentInternalInstance | null;
type DialogRefFn = (el: InstanceType<typeof CustomDialog>) => void;

interface IOtherSlots {
  /* 获取header内容 */
  header?: () => VNode | string;
  /* 获取footer内容 */
  footer?: () => VNode | string;
  'footer-btn-start'?: () => VNode | string;
  'footer-btn-middle'?: () => VNode | string;
  'footer-btn-end'?: () => VNode | string;
}

interface UseCustomDialogParameter {
  /* 对话框属性 */
  dialogProps?: PartialCustomDialogProps;
  /* 获取对话框内容 */
  content?: DialogContent;
  otherSlots?: IOtherSlots;
  /* 获取组件实例 */
  curInstance?: CurInstance;
  /* 是否立即打开(默认为true) */
  immediate?: boolean;
  /* 是否返回dialogProps */
  returnDialogProps?: boolean;
}

interface UseCustomDialogResult {
  dialogRef: Ref<InstanceType<typeof CustomDialog>>;
  contentRef: Ref<any>;
  open:
    | (() => void)
    | ((
        props?: PartialCustomDialogProps,
        content?: DialogContent,
        otherSlots?: IOtherSlots
      ) => Omit<UseCustomDialogResult, 'open' | 'returnDialogProps'>);
  close: () => void;
  setDialogProps: (newProps: PartialCustomDialogProps) => void;
  reactiveDialogProps: Reactive<InitProps & PartialCustomDialogProps>;
}

interface InitProps {
  modelValue: boolean;
  'onUpdate:modelValue': (val: boolean) => void;
  ref: DialogRefFn;
}

export const getDialogKey = () => $uuidV4();

/**
 * 使用 CustomDialog
 * @param {UseCustomDialogParameter} options - 自定义对话框参数
 * @return {UseCustomDialogResult} - 自定义对话框结果
 */
const _useCustomDialog = (options: UseCustomDialogParameter = {}): UseCustomDialogResult => {
  const _curInstance: ComponentInternalInstance | null = getCurrentInstance();
  /* 获取到了当前实例, 则immediate的默认值为false, 否则为true;
   * 获取到了实例则说明 当前方法是在 <script setup> 顶层或者Vue的生命周期顶层调用;
   * */
  const { dialogProps = {}, immediate = false, curInstance = () => _curInstance, returnDialogProps = false } = options;

  const dialogRef = ref<InstanceType<typeof CustomDialog>>();
  const contentRef = shallowRef(null);
  let reactiveDialogProps: Reactive<InitProps & PartialCustomDialogProps> = reactive({}) as Reactive<
    InitProps & PartialCustomDialogProps
  >;

  if (returnDialogProps) {
    resetProps();
  } else if (immediate) {
    mountDialog();
  }

  /**
   * 初始化dialogProps
   */
  function resetProps() {
    reactiveDialogProps = reactive({
      modelValue: false,
      'onUpdate:modelValue': (val: boolean) => {
        reactiveDialogProps.modelValue = val;
      },
      ref: (el: InstanceType<typeof CustomDialog>) => {
        dialogRef.value = el;
      },
      ...dialogProps
    });
  }

  /**
   * 设置 DialogProps
   */
  function setDialogProps(newProps: PartialCustomDialogProps): void {
    Object.assign(reactiveDialogProps, newProps);
  }

  /**
   * 挂载 Dialog
   */
  function mountDialog(
    props: PartialCustomDialogProps = dialogProps as PartialCustomDialogProps,
    content: DialogContent = options.content as DialogContent,
    otherSlots: IOtherSlots = options.otherSlots as IOtherSlots
  ) {
    if (typeof content !== 'function') throw TypeError('content 必须是一个返回 VNode/String 的函数');

    const dialogKey = getDialogKey();

    /* 开启dialog时, 重置 reactiveDialogProps */
    resetProps();
    /* 配置本次开启的props */
    if (!validateUtils.isEmpty(props)) setDialogProps({ ...props });

    const dialogComponent = defineComponent({
      name: `CustomDialogWrapper_${dialogKey}`,
      render() {
        const dialogSlots: IOtherSlots & { default: () => VNode | string } = {
          default: () => content(contentRef)
        };

        for (const slotName in otherSlots) {
          const slotFn = otherSlots[slotName as keyof IOtherSlots];
          if (typeof slotFn !== 'function') throw TypeError('otherSlots 的每个属性必须是一个返回 VNode/String 的函数');
          dialogSlots[slotName as keyof IOtherSlots] = () => slotFn();
        }

        return h(CustomDialog, reactiveDialogProps, dialogSlots);
      }
    });

    let unmountHandler: (() => void) | null = mountAnywhere(dialogComponent, {
      mountNodeKey: dialogKey,
      comInstance: curInstance
    });

    open();

    let watchVisibleWatch: (() => void) | null = watch(
      () => reactiveDialogProps.modelValue,
      (val) => {
        if (!val) {
          nextTick(() => {
            unmountHandler?.();
            watchVisibleWatch?.();
            unmountHandler = null;
            watchVisibleWatch = null;
          });
        }
      }
    );

    return { dialogRef, contentRef, close, setDialogProps };
  }

  /**
   * 开启 Dialog
   */
  function open(props?: PartialCustomDialogProps) {
    /* 配置本次开启的props */
    if (!validateUtils.isEmpty(props)) setDialogProps({ ...props });
    reactiveDialogProps.modelValue = true;
  }

  /**
   * 关闭 Dialog
   */
  function close() {
    reactiveDialogProps.modelValue = false;
  }

  return {
    dialogRef: dialogRef as Ref<InstanceType<typeof CustomDialog>>,
    contentRef,
    open: returnDialogProps ? open : mountDialog,
    close,
    setDialogProps,
    reactiveDialogProps
  };
};

export default _useCustomDialog;
