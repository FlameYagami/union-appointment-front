const useMessageCenterStore = defineStore('message-center', () => {
  const msgCount = ref(0);
  const msgUnreadCount = ref(0);

  /**
   * 设置消息的数量
   *
   * @param {number} value - 消息的数量
   */
  function setMsgCount(value) {
    msgCount.value = value;
  }

  /**
   * 设置未读消息的数量
   *
   * @param {number | function} value - 未读消息的数量
   */
  function setMsgUnreadCount(value) {
    const val = value instanceof Function ? value(msgUnreadCount.value) : value;
    msgUnreadCount.value = val <= 0 ? 0 : val;
  }
  return {
    msgCount,
    msgUnreadCount,
    setMsgCount,
    setMsgUnreadCount
  };
});

export default useMessageCenterStore;
