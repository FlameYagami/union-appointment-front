import type { ColumnDefaultSlotScope, CtTableOperateBtnType } from '@/components/CustomTable/types/custom-table';
import { renderOperateBtn } from '@/components/CustomTable/utils/renderOperateBtn';
import { renderOperateBtnBySlot } from '@/components/CustomTable/utils/renderOperateBtnBySlot.js';

const showButtonLimit = 3;
const moreText = '更多';

export default defineComponent({
  name: 'CtTableOperateColButtonBox',
  props: {
    slot: { type: [Function, null], required: true },
    scope: { type: Object as PropType<ColumnDefaultSlotScope>, default: () => ({}) },
    /** 操作列配置 */
    operateBtnConfig: { type: Array as PropType<CtTableOperateBtnType[]>, default: () => [] }
  },
  emits: {
    'row-width-change': (rowIndex: number, width: number) => true
  },

  setup(props, { emit }) {
    const { slot, scope, operateBtnConfig } = props;
    const { boxRef, renderBtnBox } =
      operateBtnConfig.length > 0
        ? renderOperateBtn(
            {
              scope: scope as ColumnDefaultSlotScope,
              operateBtnConfig: operateBtnConfig as CtTableOperateBtnType[]
            },
            {
              showButtonLimit,
              moreText
            }
          )
        : renderOperateBtnBySlot({ slot, scope }, { showButtonLimit, moreText });

    onMounted(() => {
      /* ======= 宽度测量逻辑 ======= */
      nextTick(() => {
        if (boxRef.value) {
          const width = boxRef.value.offsetWidth;
          emit('row-width-change', scope.$index, width);
        }
      });
    });

    return {
      renderBtnBox
    };
  },
  render() {
    return this.renderBtnBox();
  }
});
