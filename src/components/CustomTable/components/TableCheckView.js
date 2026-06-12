import { ElPopconfirm } from 'element-plus';

import CtButton from '@/components/CtButton/index.vue';
import CustomTable from '@/components/CustomTable/index.vue';
import SvgIcon from '@/components/SvgIcon/index.vue';
import { useCustomDialog } from '@/hooks/useCustomDialog/index.js';

export default defineComponent({
  name: 'TableCheckView',
  props: {
    rows: { type: Array, default: () => [] },
    columns: { type: Array, default: () => [] },
    elTableRef: { type: [Object, null], default: null },
    exportFn: { type: [Function, null], default: null }
  },
  setup(props, { slots }) {
    const { open, close } = useCustomDialog();
    const hasRows = computed(() => props.rows.length > 0);

    function clearSelection() {
      props.elTableRef?.clearSelection();
    }

    const show = () => {
      /** @type {CtTableOperateBtnType} */
      const operateBtnConfig = [
        {
          text: '移除',
          type: 'danger',
          onClick: ({ row }) => {
            props.elTableRef?.toggleRowSelection(row, false);
          }
        }
      ];

      /** @type {PartialCustomDialogProps} */
      const dialogProps = {
        title: '勾选数据',
        bodyClass: 'custom-dialog-table-check-view',
        confirmText: '导出',
        confirmType: 'warning',
        disabledConfirm: () => !hasRows.value,
        confirm: async (done) => {
          if (typeof props.exportFn === 'function') {
            try {
              await props.exportFn();
              clearSelection();
              done();
            } catch (err) {
              console.error(err);
            }
          }
        }
      };

      const content = () => h(CustomTable, { columns: props.columns, operateBtnConfig, data: props.rows });

      /** @type {IOtherSlots} */
      const otherSlots = {
        'footer-btn-middle': () => {
          return h(
            ElPopconfirm,
            {
              title: '确认清空已勾选数据吗？',
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              placement: 'right',
              type: 'danger',
              'onConfirm': () => {
                clearSelection();
                close();
              }
            },
            { reference: () => h(CtButton, { type: 'danger', disabled: !hasRows.value }, { default: () => '清空' }) }
          );
        }
      };

      open(dialogProps, content, otherSlots);
    };

    return () => {
      const ctx =
        typeof slots.default === 'function'
          ? slots.default({ show, clearSelection })
          : h('div', { class: 'table-check-box' }, [
              h(
                'div',
                { class: 'table-check-box-inner' },
                h('p', { class: 'table-check-text', onClick: show }, ['已勾选', h('span', props.rows?.length || 0)]),
                h('span', { class: 'table-check-divider' }),
                h(
                  'span',
                  {
                    class: 'table-check-clear-text',
                    onClick: clearSelection
                  },
                  [h(SvgIcon, { icon: 'line-close' }), '清空']
                )
              )
            ]);

      return hasRows.value && ctx;
    };
  }
});
