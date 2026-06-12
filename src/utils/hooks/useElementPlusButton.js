import { debounceHandler } from '@/utils/tool/tool.js';

export function useElementPlusButton() {
  /**
   * 处理 鼠标抬起事件
   * 处理 ElementPlus 按钮 点击后不会自动失焦问题
   * @param event
   */
  function handelMouseUp(event) {
    const elBtn = getElButton(event.target);
    if (!!elBtn) {
      elBtn.blur();
    }

    function getElButton(element) {
      return element.closest('.el-button');
    }
  }

  useEventListener('mouseup', debounceHandler(handelMouseUp, 300));
}
