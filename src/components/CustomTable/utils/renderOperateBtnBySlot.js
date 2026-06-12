import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus';

import SvgIcon from '@/components/SvgIcon/index.vue';
import { hasPermiOne } from '@/plugin/auth.js';

const permiReg = /^[a-zA-Z0-9_-]+:[a-zA-Z0-9_-]+(:[a-zA-Z0-9_-]+)?$/;
export function renderOperateBtnBySlot(props, renderConfig) {
  const { showButtonLimit, moreText } = renderConfig;
  const vnodeArray = props.slot ? props.slot(props.scope) : [];
  const result = filterVNode(vnodeArray);

  const _limit = result.length > showButtonLimit ? showButtonLimit - 1 : showButtonLimit;
  const _showButtonList = result.slice(0, _limit);
  const _moreButtonList = result.slice(_limit);

  const boxRef = ref(null);

  function renderDownloadBtn() {
    const arr = [];
    if (_moreButtonList?.length > 0) {
      arr.push(
        h(
          ElDropdown,
          { popperClass: 'ct-table__operate-col-button-more-popper' },
          {
            default: () => {
              return h('span', { class: 'ct-table__operate-col-button-more' }, [
                moreText,
                h(SvgIcon, { class: 'ct-table__operate-col-button-more-icon', icon: 'line-arrow-down' })
              ]);
            },
            dropdown: () => {
              return h(ElDropdownMenu, null, {
                default: () => {
                  return _moreButtonList.map((item) => {
                    return h(ElDropdownItem, null, {
                      default: () => h(item)
                    });
                  });
                }
              });
            }
          }
        )
      );
    }
    return arr;
  }

  const renderBtnBox = () => {
    return h(
      'div',
      {
        class: 'ct-table__operate-col-button-box',
        ref: (el) => {
          boxRef.value = el;
        }
      },
      [..._showButtonList, ...renderDownloadBtn()]
    );
  };

  return { boxRef, renderBtnBox };
}

const filterVNode = (vNodeArr) => {
  if (!vNodeArr) return [];
  const resultArr = [];
  _run(vNodeArr);

  function _run(arr) {
    for (const _vnode of arr) {
      if (validVNode(_vnode)) {
        resultArr.push(_vnode);
      }
      _vnode.children && _run(_vnode.children);
    }
  }

  return resultArr.filter((_vnode) => vnodeHasPermi(_vnode));
};

const validVNode = (vnode) => {
  return (
    (vnode && typeof vnode.type === 'string') || typeof vnode.type === 'object' || typeof vnode.type === 'function'
  );
};

/* 校验vnode的v-hasPermi 自定义指令 的权限是否存在 */
const vnodeHasPermi = (vnode) => {
  /* 不存在自定义指令 */
  if (!Array.isArray(vnode.dirs)) return true;
  const permiArr = vnode.dirs
    .map((item) => item.value)
    .find((item) => Array.isArray(item) && item.every((str) => isPermiStr(str)));
  /* 不存在 v-hasPermi 自定义指令*/
  if (!Array.isArray(permiArr)) return true;
  return hasPermiOne(permiArr);
};

const isPermiStr = (str) => typeof str === 'string' && permiReg.test(str);
