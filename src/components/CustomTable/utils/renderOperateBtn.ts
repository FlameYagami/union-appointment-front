import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus';

import CtTableOperateButton from '@/components/CtTableOperateButton/index.vue';
import type {
  ColumnDefaultSlotScope,
  CtTableOperateBtnType,
  DOMEventCallbackMap,
  DOMEventParameterTypes
} from '@/components/CustomTable/types/custom-table';
import SvgIcon from '@/components/SvgIcon/index.vue';
import { hasPermiOne } from '@/plugin/auth.js';

const eventRegex = /^on[A-Z][a-z]+$/;

type EventMapType = Record<
  keyof DOMEventParameterTypes,
  (event: DOMEventParameterTypes[keyof DOMEventParameterTypes]) => void
>;

export function renderOperateBtn(
  props: { scope: ColumnDefaultSlotScope; operateBtnConfig: CtTableOperateBtnType[] },
  renderConfig: { showButtonLimit: number; moreText: string }
) {
  const { scope, operateBtnConfig } = props;
  const { showButtonLimit, moreText } = renderConfig;

  /* 获取显示的按钮 */
  const showOperateBtnList = operateBtnConfig.filter((col) => {
    const { vIf, permissions } = col;
    return (typeof vIf !== 'function' || vIf(scope)) && (!permissions || hasPermiOne(permissions));
  });

  /* 若显示的按钮超过了最大限制, 需要加入一个更多按钮, 所以需要减一 */
  const _limit = showOperateBtnList.length > showButtonLimit ? showButtonLimit - 1 : showButtonLimit;

  /* 直接显示的按钮列表 */
  const btnList = showOperateBtnList.slice(0, _limit);

  /* 下拉的按钮列表 */
  const moreDropdownBtnList = showOperateBtnList.slice(_limit);

  function renderBtnComponent(col: CtTableOperateBtnType) {
    const { text, icon, className, type, disabled } = col;
    const isDisabled = typeof disabled === 'function' ? disabled(scope) : disabled;
    const eventMap: EventMapType = {} as EventMapType;
    for (const [key, value] of Object.entries(col)) {
      /* 匹配事件回调的key */
      if (eventRegex.test(key)) {
        const k = key as keyof DOMEventCallbackMap;
        if (typeof value === 'function') {
          eventMap[k] = (event: DOMEventParameterTypes[typeof k]) => value(scope, event as any);
        } else {
          throw new Error(`${key}的值必须是一个函数`);
        }
      }
    }

    return h(CtTableOperateButton, {
      text: text,
      icon: icon,
      class: typeof className === 'function' ? className(scope) : className,
      type: type,
      disabled: isDisabled,
      mouseOnDisabled: typeof col.mouseOnDisabled === 'function' ? col.mouseOnDisabled(scope) : col.mouseOnDisabled,
      ...eventMap
    });
  }

  function renderDropdownBtn(list: CtTableOperateBtnType[]) {
    return list.length > 0
      ? h(
          ElDropdown,
          { popperClass: 'ct-table__operate-col-button-more-popper' },
          {
            default: () => {
              return h('span', { class: 'ct-table__operate-col-button-more' }, [
                moreText,
                h(SvgIcon, {
                  class: 'ct-table__operate-col-button-more-icon',
                  icon: 'line-arrow-down'
                })
              ]);
            },
            dropdown: () => {
              return h(ElDropdownMenu, null, {
                default: () => {
                  return list.map((col) => {
                    return h(ElDropdownItem, null, {
                      default: () => renderBtnComponent(col)
                    });
                  });
                }
              });
            }
          }
        )
      : null;
  }

  const boxRef = ref<HTMLElement | null>(null);

  const renderBtnBox = () => {
    const buttons = btnList.map((col) => renderBtnComponent(col));
    const dropdownBtn = renderDropdownBtn(moreDropdownBtnList);
    if (dropdownBtn) buttons.push(dropdownBtn);
    return h(
      'div',
      {
        class: 'ct-table__operate-col-button-box',
        ref: (el) => {
          boxRef.value = el as HTMLElement | null;
        }
      },
      buttons
    );
  };

  return { boxRef, renderBtnBox };
}
