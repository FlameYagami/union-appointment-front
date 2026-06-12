/**
 *  选择框滚动加载
 */
import { debounceHandler } from '@/utils/tool/tool.js';

export default {
  beforeMount(el, binding) {
    const { load, loadThreshold = 15 } = binding.value;
    const scrollWrap = document.querySelector(`.${binding.arg} .el-select-dropdown__wrap`);

    const loadMore = debounceHandler((e) => {
      if (scrollWrap.scrollHeight - scrollWrap.scrollTop - scrollWrap.clientHeight <= loadThreshold) {
        load();
      }
    }, 500);

    function scrollFn() {
      loadMore();
    }

    // 将获取到的dom和函数挂载到el-select上，实例销毁时好处理
    el.selectDomInfo = scrollWrap;
    el.selectLoadMore = scrollFn;

    scrollWrap.addEventListener('scroll', scrollFn);
  },

  // 实例销毁
  beforeUnmount(el) {
    if (el.selectLoadMore) {
      el.selectDomInfo.removeEventListener('scroll', el.selectLoadMore);
      el.selectDomInfo?.remove?.();
      delete el.selectDomInfo;
      delete el.selectLoadMore;
    }
  }
};
