<script setup>
import { apiGetSysMessageUnread } from '@/api/system/message.js';
import useSettingsStore from '@/store/modules/settings.js';
import useMessageCenterStore from '@/views/message-center/message-store.js';

defineOptions({ name: 'VabNotice' });
const router = useRouter();
const settingsStore = useSettingsStore();
const { theme } = storeToRefs(settingsStore);
const { setMsgUnreadCount } = useMessageCenterStore();
const { msgUnreadCount } = storeToRefs(useMessageCenterStore());

onMounted(() => {
  // apiGetSysMessageUnread().then((res) => {
  //
  //   setMsgUnreadCount(+res.data);
  // });
});
</script>

<template>
  <!--<router-link :to="{ name: 'MessageCenterPage' }" class="notice-bell">-->
  <el-badge v-if="theme.showNotice" :hidden="!msgUnreadCount" :value="msgUnreadCount" type="danger">
    <svg-icon icon="line-bell" />
  </el-badge>
  <!--</router-link>-->
</template>

<style lang="scss" scoped>
.notice-bell {
  color: inherit;
}
</style>
