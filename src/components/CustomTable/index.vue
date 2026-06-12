<template>
  <el-table
    v-if="props.columns?.length > 0"
    ref="elTableRef"
    :data="props.data"
    :class="{
      'hide-select-all': !props.multiple || props.hideSelectAll,
      'checked-on-click': enableCheckbox && props.checkedOnClick,
      'not-operate-button': notOperateButton
    }"
    class="custom-table"
    @selection-change="handleSelectionChange"
    @row-click="rowClick"
    @cell-contextmenu="cellContentMenu"
  >
    <template #empty>
      <slot name="empty"></slot>
    </template>
    <!--选择框-->
    <el-table-column
      v-if="enableCheckbox"
      :selectable="columnSelectable"
      :width="selectionWidth"
      :reserve-selection="reserveSelection"
      align="center"
      fixed
      type="selection"
    >
      <template v-if="!props.hideSelection && !!slots.selection" #default="scope">
        <slot
          :$index="scope.$index"
          :cell-index="scope.cellIndex"
          :column="scope.column"
          :expanded="scope.expanded"
          :row="scope.row"
          :store="scope.store"
          name="selection"
        ></slot>
      </template>
    </el-table-column>
    <!--序号列-->
    <el-table-column
      v-if="!props.hideSerialNumber"
      :width="props.serialNumberWidth"
      align="center"
      fixed="left"
      header-align="center"
      label="序号"
      type="index"
    >
      <template #default="{ $index }">
        {{ ((props.queryParams.pageNum || 1) - 1) * (props.queryParams.pageSize || 10000) + $index + 1 }}
      </template>
    </el-table-column>

    <!--主要内容-->
    <ct-table-column-content :columns="props.columns" :empty-text="props.emptyText" :table-slots="slots" />

    <!--操作列-->
    <ct-table-operate-column />

    <!--展开列-->
    <el-table-column v-if="!!slots['column-expand']" type="expand">
      <template #default="scope">
        <slot
          :$index="scope.$index"
          :cell-index="scope.cellIndex"
          :column="scope.column"
          :expanded="scope.expanded"
          :row="scope.row"
          :store="scope.store"
          name="column-expand"
        ></slot>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup>
import CtTableColumnContent from '@/components/CustomTable/components/ct-table-column-content.js';
import { useOperateColumn } from '@/components/CustomTable/hooks/useOperateColumn.ts';
import { createCopyBtn, handleCopy, isInsideElement } from '@/components/CustomTable/utils/index.js';
import { useLockedModel } from '@/hooks/useLockedModel/index.js';

defineOptions({ name: 'CustomTable' });

const props = defineProps({
  data: { type: Array, default: () => [] },
  columns: { type: Array, default: () => [] },
  /** 操作列配置 */
  operateBtnConfig: { type: Array, default: () => [] },
  rowClickHandler: { type: [Function, null], default: null },
  selectionHandler: { type: [Function, null], default: null },
  selectedRows: { type: [Object, null], default: null },
  /* 数据刷新后是否保留勾选项 */
  reserveSelection: { type: Boolean, default: false },
  /* 是否隐藏全选勾选框 */
  selectionWidth: { type: [String, Number], default: 55 },
  hideSelectAll: { type: Boolean, default: false },
  hideSelection: { type: Boolean, default: false },
  /* 选择框是否多选 */
  multiple: { type: Boolean, default: true },
  /* 在开启勾选后 点击行时勾选 */
  checkedOnClick: { type: Boolean, default: true },
  /* 点击行时展开 */
  expansionOnClick: { type: Boolean, default: false },
  hideOperateCol: { type: Boolean, default: false },
  hideSerialNumber: { type: Boolean, default: false },
  serialNumberWidth: { type: Number, default: 100 },
  operateColWidth: { type: String, default: '160' },
  /* 仅对 type=selection 的列有效，类型为 Function，Function 的返回值用来决定这一行的 CheckBox 是否可以勾选 */
  columnSelectable: { type: [Function, null], default: () => () => true },
  queryParams: { type: Object, default: () => ({ pageSize: 10, pageNum: 1 }) },
  emptyText: { type: String, default: '-' }
});
const emit = defineEmits(['update:selectedRows']);

const slots = useSlots();
const elTableRef = ref(null);
const enableCheckbox = computed(() => {
  return !props.hideSelection && (props.selectedRows || props.selectionHandler || !!slots.selection);
});

const { CtTableOperateColumn, notOperateButton } = useOperateColumn(props, slots, elTableRef);

const attrs = useAttrs();
const { update: updateSelectedRows } = useLockedModel(props, emit, 'selectedRows', [], attrs);

/**
 * 当选择项发生变化时会触发该事件
 * @param selection 新的选中项
 */
function handleSelectionChange(selection) {
  if (typeof props.selectionHandler !== 'function' && !props.selectedRows) return;

  /* 处理单选逻辑 */
  if (!props.multiple) {
    const len = selection.length;

    /* 单选模式下 多个勾选直接忽略，等待处理成单个勾选再返回, 保留最后一条数据 */
    if (len > 1) {
      elTableRef.value.toggleRowSelection(selection[0], false);
      return;
    }
  }

  updateSelectedRows([...selection]);
  typeof props.selectionHandler === 'function' && props.selectionHandler(selection);
}

const insideClassNames = ['el-form-item', 'operate-col', 'el-switch', 'link-text'];

/**
 * 行点击事件
 */
function rowClick(row, column, event) {
  if (typeof props.rowClickHandler === 'function') {
    props.rowClickHandler(row, column, event);
  }

  if (!isInsideElement(event.target, insideClassNames)) {
    // 是否在点击行时勾选
    if (enableCheckbox.value && props.checkedOnClick) {
      elTableRef.value.toggleRowSelection(row);
    }

    // 是否在点击行时展开/收起
    if (!slots['column-expand'] && props.expansionOnClick) {
      elTableRef.value.toggleRowExpansion(row);
    }
  }
}

let copyBtn;

function cellContentMenu(row, column, cell, event) {
  event.preventDefault();
  if (isInsideElement(event.target, ['operate-col']) || cell.innerText === props.emptyText || !cell.innerText) return;
  if (copyBtn) copyBtn.remove();

  copyBtn = createCopyBtn(event);

  const stop = useEventListener(window, 'click', () => {
    copyBtn?.remove();
    stop();
  });

  useEventListener(copyBtn, 'click', () => {
    handleCopy(cell.innerText);
    copyBtn?.remove();
    stop();
  });
}

function removeTableTooltip() {
  nextTick(() => {
    unref(elTableRef)
      ?.$el?.querySelectorAll('.el-popper')
      ?.forEach((el) => {
        el?.remove();
      });
  });
}

onBeforeUnmount(() => {
  removeTableTooltip();
});
onDeactivated(() => {
  removeTableTooltip();
});

defineExpose({
  elTableRef
});
</script>

<style lang="scss">
@use 'sass:color';

.el-table.custom-table {
  user-select: none;

  td.operate-col,
  th.operate-col {
    .cell {
      white-space: nowrap;
    }
  }

  &.hide-select-all {
    /** 单选模式去除全选按钮 **/
    th.el-table-column--selection {
      .cell .el-checkbox {
        visibility: hidden;
      }
    }
  }

  .el-table__row:has(.el-table-column--selection .el-checkbox__input.is-checked) {
    background-color: color.mix(#fff, $base-color-primary, 85%);
  }

  &.not-operate-button {
    th,
    td {
      &.operate-col {
        &::before {
          box-shadow: none;
        }

        .cell {
          width: 0;
          height: 0;
          padding: 0;
        }
      }
    }
  }

  &.checked-on-click {
    .el-table__row {
      cursor: pointer;
    }
  }

  .el-table__cell {
    &:has(.el-switch) {
      padding: 0;
    }

    .el-form-item {
      width: 100% !important;
      margin: 0;

      .el-form-item__content {
        margin: 0 !important;

        .el-switch__core {
          margin: 0 auto;
        }
      }
    }

    .link-text {
      color: var(--el-color-primary);
      cursor: pointer;

      &:hover {
        text-decoration: underline;
        text-underline-offset: 6px;
      }
    }
  }

  &.el-table--border {
    .el-table__body {
      .el-table__cell {
        border-color: transparent;
      }
    }
  }
}
</style>
