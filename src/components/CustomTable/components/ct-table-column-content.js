import { ElTableColumn } from 'element-plus';
import { isVNode, Comment } from 'vue';

import DictTag from '@/components/DictTag/index.vue';

export default defineComponent({
  name: 'CtTableColumnContent',
  props: {
    columns: { type: Array, required: true, default: () => [] },
    tableSlots: { type: Object, required: true },
    emptyText: { type: String, default: '-' }
  },
  setup(props) {
    function isNotEmpty(val) {
      return val !== null && val !== undefined && val !== '';
    }

    /**
     * 过滤掉注释节点，检查是否有实际内容
     * @param slotContent
     * @returns {boolean}
     */
    const hasSlotContent = (slotContent) => {
      return (slotContent || []).some((vnode) => vnode.type !== Comment);
    };

    /**
     * 创建列插槽
     * @param {CustomTableColumn} col
     * @returns {{}}
     */
    function createColumnSlots(col) {
      const columnSlots = {};

      columnSlots.header = (scope) => {
        let result = null;
        if (props.tableSlots['column-header'] instanceof Function) {
          result = props.tableSlots['column-header'](scope);
        } else if (props.tableSlots['header-' + col.prop] instanceof Function) {
          result = props.tableSlots['header-' + col.prop](scope);
        } else if (typeof col.renderHeaderCell === 'function') {
          result = col.renderHeaderCell(scope, col);
        }
        return result;
      };

      columnSlots.default = (scope) => {
        let result;

        if (col.children?.length > 0) {
          result = formatColumn(col.children);
        } else if (
          props.tableSlots['column-body'] instanceof Function &&
          hasSlotContent(props.tableSlots['column-body'](scope))
        ) {
          result = props.tableSlots['column-body'](scope);
        } else if (
          props.tableSlots[col.prop] instanceof Function &&
          hasSlotContent(props.tableSlots[col.prop](scope))
        ) {
          result = props.tableSlots[col.prop](scope);
        } else if (typeof col.renderCell === 'function') {
          result = col.renderCell(scope, col);
        } else {
          const { row } = scope;
          const val = col.format instanceof Function ? col.format(row) : row[col.prop];
          const dictOptions = toValue(col.dictOptions);
          const emptyText = col.emptyText || props.emptyText;

          if (isVNode(val)) {
            /* VNode */
            result = val;
          } else if (dictOptions instanceof Array) {
            /* 字典 */
            result = h(DictTag, { options: dictOptions, value: val, emptyText: emptyText });
          } else {
            /* 文本 | link | 空值 */
            const resultProps =
              col.clickHandler instanceof Function
                ? { class: 'link-text', onClick: () => col.clickHandler(scope) }
                : null;

            const resultContent = isNotEmpty(val) ? val : emptyText;

            result = h('span', resultProps, resultContent);
          }
        }

        return result;
      };

      return columnSlots;
    }

    /**
     *
     * @param {CustomTableColumn[]} columns
     * @returns {*}
     */
    function formatColumn(columns) {
      return columns
        .filter((v) => !v.hide)
        .map((col) => {
          const columnProps = {
            key: col.prop,
            align: col.align || 'center',
            headerAlign: col.headerAlign || col.align || 'center',
            label: col.label,
            prop: col.prop,
            showOverflowTooltip: !col.hideTooltip
          };

          if (Object.prototype.hasOwnProperty.call(col, 'minWidth')) columnProps.minWidth = col.minWidth;
          if (Object.prototype.hasOwnProperty.call(col, 'width')) columnProps.width = col.width;
          if (Object.prototype.hasOwnProperty.call(col, 'fixed')) columnProps.fixed = col.fixed;

          const columnSlots = createColumnSlots(col);

          return h(ElTableColumn, columnProps, columnSlots);
        });
    }

    return () => formatColumn(props.columns);
  }
});
