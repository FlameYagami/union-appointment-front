<template>
  <el-dialog
    v-if="visible"
    ref="elDialogRef"
    v-model="visible"
    :class="classNameObj"
    :style="getStyleObj"
    :before-close="beforeCloseHandler"
    class="custom-dialog"
    v-bind="elDialogBindProps"
    @closed="closedHandler"
  >
    <template v-if="!!slots.header" #header>
      <slot :show-close="dialogConfig.showClose" :title="dialogConfig.title" name="header"></slot>
    </template>

    <template #default>
      <ct-scroll>
        <slot :param="dialogConfig.param || {}" name="default"></slot>
      </ct-scroll>
      <div v-if="dialogLoadingVisible" v-loading="dialogLoadingVisible" class="loading-container"></div>
    </template>

    <template v-if="isShowFooter" #footer>
      <el-form :disabled="dialogLoadingVisible">
        <slot :param="dialogConfig.param || {}" name="footer">
          <slot :param="dialogConfig.param || {}" name="footer-btn-start"></slot>
          <ct-button
            v-if="!dialogConfig.hideCancel"
            :type="dialogConfig.cancelType"
            :class="dialogConfig.cancelClass"
            @click="cancelClick"
          >
            {{ dialogConfig.cancelText }}
          </ct-button>
          <slot :param="dialogConfig.param || {}" name="footer-btn-middle"></slot>
          <ct-button
            v-if="!dialogConfig.hideConfirm"
            :disabled="confirmIsDisabled"
            :type="dialogConfig.confirmType"
            :class="dialogConfig.confirmClass"
            @click="confirmClick"
          >
            {{ dialogConfig.confirmText }}
          </ct-button>
          <slot :param="dialogConfig.param || {}" name="footer-btn-end"></slot>
        </slot>
      </el-form>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import type { PartialCustomDialogProps } from '@/components/CustomDialog/types/ct-dialog';
import { ctComProps, formatSize } from '@/components/CustomDialog/utils/index.ts';
import { $lodash } from '@/plugin/tool.js';
import { validateUtils } from '@/utils/validateUtils/index.js';

import type { ElDialog } from 'element-plus';

defineOptions({ name: 'CustomDialog' });

const props = withDefaults(defineProps<PartialCustomDialogProps>(), {
  /* ======= ElDialog props ======= */
  title: '系统弹窗',
  width: 800,
  showClose: true,
  appendToBody: true,
  destroyOnClose: true,
  closeOnClickModal: false,
  closeOnPressEscape: true,
  lockScroll: false,
  modal: true,
  /* 是否让 Dialog 的 header 和 footer 部分居中排列 */
  center: false,
  /* 是否水平垂直对齐对话框 */
  alignCenter: false,
  draggable: false,
  overflow: false,
  fullscreen: false,
  /* ======= CustomDialog 自定义props ======= */
  showFooter: true,
  hideConfirm: false,
  hideCancel: false,
  confirmText: '确认',
  confirmType: 'primary',
  confirmClass: '',
  cancelText: '关闭',
  cancelType: 'default',
  cancelClass: '',
  disabledConfirm: false,
  titleAlign: 'start' as const,
  footerAlign: 'center' as const,
  /* 是否显示loading */
  showLoading: true,
  minWidth: 'auto'
});

const emit = defineEmits(['closed']);

const visible = defineModel('modelValue', { type: Boolean, default: false });

interface IElDialogStyle {
  '--el-dialog-min-width'?: string;
  '--el-dialog-width'?: string;
}

const slots = useSlots();

const elDialogRef = ref<InstanceType<typeof ElDialog>>();

/* dialog 默认配置 */
let _defaultOptions: PartialCustomDialogProps | null = null;
/* 是否已合并(初始化)配置 */
let configMerged = false;
const dialogLoadingVisible = ref<boolean>(props.showLoading);
const dialogConfig = ref<PartialCustomDialogProps>({});

const confirmIsDisabled = computed<boolean>(() => {
  return typeof props.disabledConfirm === 'function' ? props.disabledConfirm() : props.disabledConfirm;
});

/**
 * 是否显示底部栏
 * 判空逻辑是因为弹窗开始时【dialogConfig】没有值，所以需要先使用【props】的默认值
 * */
const isShowFooter = computed(() => {
  return (
    !!slots.footer ||
    (validateUtils.isEmpty(dialogConfig.value.showFooter) ? props.showFooter : dialogConfig.value.showFooter)
  );
});

const getStyleObj = computed<IElDialogStyle>(() => {
  const styleObj: IElDialogStyle = {};
  if (props.minWidth) styleObj['--el-dialog-min-width'] = formatSize(props.minWidth);
  if (props.width) styleObj['--el-dialog-width'] = formatSize(props.width);
  return styleObj;
});

const classNameObj = computed<Record<string, boolean>>(() => {
  return {
    [`title-${dialogConfig.value.titleAlign}`]: true,
    [`footer-${dialogConfig.value.footerAlign}`]: true
  };
});

const elDialogBindProps = computed<PartialCustomDialogProps>(() => {
  const result: PartialCustomDialogProps = {};

  (Object.keys(dialogConfig.value) as (keyof PartialCustomDialogProps)[]).forEach((k) => {
    if (!ctComProps.includes(k) && k !== 'modelValue') {
      result[k] = dialogConfig.value[k] as any;
    }

    if (validateUtils.isEmpty(result[k])) delete result[k];
  });

  return result;
});

/**
 * 监听props变化
 */
watch(
  () => Object.keys(props).reduce((acc, cur) => ({ ...acc, [cur]: props[cur] }), {}),
  (newVal, oldVal) => {
    if (!configMerged) return;
    for (const key in newVal) {
      if (!$lodash.isEqual(newVal[key], oldVal[key])) dialogConfig.value[key] = newVal[key];
      // if (validateUtils.isEmpty(newVal[key])) delete dialogConfig.value[key];
    }
  },
  { deep: true }
);

watch(
  () => visible.value,
  (newVal, oldVal) => {
    if (newVal && !oldVal) {
      afterOpen();
    } else if (oldVal && !newVal) {
      elDialogRef.value?.handleClose?.();
    }
  }
);

/**
 * 开始加载
 */
const startLoading = () => {
  dialogLoadingVisible.value = true;
};

/**
 * 完成加载
 */
const doneLoading = () => {
  dialogLoadingVisible.value = false;
};

const afterOpen = async () => {
  if (!configMerged) mergeConfig();

  const loadData = dialogConfig.value.loadData;

  if (typeof loadData === 'function') {
    startLoading();
    await nextTick();
    try {
      await loadData();
      doneLoading();
    } catch (err) {
      console.error('[CustomDialog:loadData]:', err);
      dialogClose();
    }
  } else {
    doneLoading();
    if (!!loadData) {
      throw TypeError('[CustomDialog]: loadData必须是一个返回Promise的函数');
    }
  }
  configMerged = true;
};

/**
 * 关闭前的回调，会暂停 Dialog的关闭.
 * 回调函数内执行 done 参数方法的时候才是真正关闭对话框的时候.
 */
const beforeCloseHandler = (done: () => void) => {
  if (typeof dialogConfig.value.beforeClose === 'function') {
    // @ts-ignore
    dialogConfig.value.beforeClose(done);
  } else {
    done();
  }
};

/**
 * 关闭动画结束的回调
 */
const closedHandler = () => {
  emit('closed');
  /* 重置状态 */
  dialogLoadingVisible.value = !!dialogConfig.value.showLoading;
  dialogConfig.value = {};
  configMerged = false;
  _defaultOptions = null;
  doneLoading();
};

/**
 * 点击确认
 */
const confirmClick = () => {
  if (typeof dialogConfig.value.confirm === 'function') {
    // @ts-ignore
    dialogConfig.value.confirm(dialogClose);
  } else {
    dialogClose();
  }
};

/**
 * 点击取消
 */
const cancelClick = () => {
  if (typeof dialogConfig.value.cancel === 'function') {
    // @ts-ignore
    dialogConfig.value.cancel(dialogClose);
  } else {
    dialogClose();
  }
};

/**
 * 合并配置
 */
const mergeConfig = () => {
  const notEmptyConfig: PartialCustomDialogProps = $lodash.omit({ ...props, ...(_defaultOptions || {}) }, 'modelValue');

  /* 移除空值 */
  for (const [k, v] in Object.entries(notEmptyConfig)) {
    if (validateUtils.isEmpty(v)) delete notEmptyConfig[k];
  }
  /* 开启后初始化配置 */
  dialogConfig.value = notEmptyConfig;
  configMerged = true;
};

/**
 * 显示弹窗
 * @param {PartialCustomDialogProps} options - 弹窗配置
 */
const dialogVisible = (options: PartialCustomDialogProps) => {
  if (Object.prototype.toString.call(options) === '[object Object]') {
    _defaultOptions = options;
  }

  mergeConfig();
  visible.value = true;
};

const dialogClose = () => {
  visible.value = false;
};

defineExpose({
  dialogVisible,
  dialogClose,
  startLoading,
  doneLoading
});
</script>

<style lang="scss" scoped>
.scroll-container {
  overflow: hidden;

  .scroll__wrap {
    height: 100%;
    overflow: auto;
  }
}

.custom-dialog {
  @mixin loading-style {
    position: relative;

    .loading-container {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 99999;
      width: 100%;
      height: 100%;
      background-color: rgb(255, 255, 255, 20%);
    }
  }

  .el-dialog__body {
    @include loading-style;

    :deep(.form-card__content) {
      grid-template-columns: 1fr 1fr;
    }
  }
}
</style>
