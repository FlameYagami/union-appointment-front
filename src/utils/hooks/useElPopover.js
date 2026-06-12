const useElPopover = () => {
  const triggerRef = ref();

  const visible = ref(false);

  const handleVisible = (target) => {
    triggerRef.value = target;
    visible.value = true;
  };

  const handleHide = () => {
    visible.value = false;
  };

  return {
    visible,
    triggerRef,
    handleVisible,
    handleHide
  };
};
export default useElPopover;
