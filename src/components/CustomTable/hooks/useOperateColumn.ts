import { type ElTable, ElTableColumn } from 'element-plus';

import type { ColumnDefaultSlotScope, CtTableOperateBtnType } from '@/components/CustomTable/types/custom-table';
import { renderOperateBtn } from '@/components/CustomTable/utils/renderOperateBtn';
import { renderOperateBtnBySlot } from '@/components/CustomTable/utils/renderOperateBtnBySlot.js';
import { hasPermiOne } from '@/plugin/auth.js';

const showButtonLimit = 3;
const moreText = '更多';

export const useOperateColumn = (
  props: Record<string, any>,
  slots: Record<string, any>,
  elTableRef: Ref<InstanceType<typeof ElTable>>
) => {
  const operateColMaxWidth = ref(0);
  const rowWidthMap = new Map();
  let layoutTimer: ReturnType<typeof setTimeout> | null = null;

  const hasOperateColumn = computed(
    () => !props.hideOperateCol && (props.operateBtnConfig?.length > 0 || !!slots['operate-col'])
  );

  const curOperateColWidth = computed(() => (operateColMaxWidth.value ? operateColMaxWidth.value + 24 : -1));

  const notOperateButton = computed(() => {
    return hasOperateColumn.value && curOperateColWidth.value === -1;
  });

  function handleRowWidthChange(rowIndex: number, width: number) {
    rowWidthMap.set(rowIndex, width);

    if (layoutTimer) clearTimeout(layoutTimer);

    layoutTimer = setTimeout(() => {
      operateColMaxWidth.value = Math.max(...rowWidthMap.values()) || 0;
      elTableRef?.value?.doLayout?.();
      layoutTimer = null;
      /* 最后需要清空 rowWidth 防止因为表格行数变化导致最大值出现问题 */
      rowWidthMap.clear();
    }, 50);
  }

  function renderOperateColumn() {
    return defineComponent({
      name: 'CtTableOperateColumn',
      render() {
        if (props.operateBtnConfig.length > 0) {
          const result =
            props.data?.length > 0 &&
            props.data.some((item: any, idx: number) => {
              return props.operateBtnConfig.some((col: CtTableOperateBtnType) => {
                const { vIf, permissions } = col;
                return (
                  (typeof vIf !== 'function' || vIf({ row: item, $index: idx } as ColumnDefaultSlotScope)) &&
                  (!permissions || hasPermiOne(permissions))
                );
              });
            });

          if (!result) return null;
        } else if (!slots['operate-col']) {
          return null;
        }

        return h(
          ElTableColumn,
          {
            width: curOperateColWidth.value,
            align: 'center',
            fixed: 'right',
            label: '操作',
            className: 'operate-col'
          },
          {
            default: (scope: ColumnDefaultSlotScope) => {
              const { operateBtnConfig } = props;
              const { boxRef, renderBtnBox } =
                operateBtnConfig.length > 0
                  ? renderOperateBtn(
                      {
                        scope: scope as ColumnDefaultSlotScope,
                        operateBtnConfig: operateBtnConfig as CtTableOperateBtnType[]
                      },
                      { showButtonLimit, moreText }
                    )
                  : renderOperateBtnBySlot(
                      { slot: slots['operate-col'] || null, scope },
                      { showButtonLimit, moreText }
                    );

              /* ======= 宽度测量逻辑 ======= */
              nextTick(() => {
                setTimeout(() => {
                  if (boxRef.value) {
                    const width = boxRef.value.offsetWidth;
                    handleRowWidthChange(scope.$index, width);
                  }
                }, 80);
              });

              return renderBtnBox();
            }
          }
        );
      }
    });
  }

  const CtTableOperateColumn = renderOperateColumn();

  return {
    CtTableOperateColumn,
    notOperateButton
  };
};
