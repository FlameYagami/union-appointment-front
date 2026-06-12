const useDropdownToolbar = () => {
  const dropdownMenuList = ref([]);
  const popoverDropdownMenuList = ref([]);

  /**
   *
   * @param {boolean} config.hideRefresh
   * @param {boolean} config.hideLeft
   * @param {boolean} config.hideRight
   * @param {boolean} config.hideOther
   * @param {boolean} config.hideAll
   */
  const getDropdownMenuList = (config = {}) => {
    const list = [];
    if (!config.hideOther) list.push({ label: '关闭其他', key: 'closeOthersTabs', icon: 'line-close' });
    if (!config.hideRefresh) list.unshift({ label: '刷新', key: 'refreshThisTab', icon: 'line-refresh' });
    if (!config.hideLeft) list.push({ label: '关闭左侧', key: 'closeLeftTabs', icon: 'line-left' });
    if (!config.hideRight) list.push({ label: '关闭右侧', key: 'closeRightTabs', icon: 'line-right' });
    if (!config.hideAll) list.push({ label: '关闭所有', key: 'closeAllTabs', icon: 'line-close' });
    return [...list];
  };

  onMounted(() => {
    dropdownMenuList.value = getDropdownMenuList();
  });

  return { dropdownMenuList, popoverDropdownMenuList, getDropdownMenuList };
};
export default useDropdownToolbar;
