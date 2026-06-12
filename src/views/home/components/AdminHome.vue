<template>
  <ct-scroll>
    <template #scroll-view>
      <div class="admin-home">
        <div class="admin-home__cell msg-notice">
          <div class="admin-home__cell-header">
            <span class="admin-home__cell-title">
              <el-badge hidden :value="msgUnreadCount">消息通知</el-badge>
            </span>
            <div class="admin-home__cell-toolbar">
              <!--<router-link :to="{ name: 'MessageCenterPage' }">查看更多></router-link>-->
            </div>
          </div>
          <div class="admin-home__cell-content">
            <!--<message-notice />-->
          </div>
        </div>
        <div class="admin-home__cell system-notice">
          <div class="admin-home__cell-header">
            <span class="admin-home__cell-title"> 系统公告 </span>
          </div>
          <div class="admin-home__cell-content">
            <system-notice-table pagination-small />
          </div>
        </div>
      </div>
    </template>
  </ct-scroll>
</template>

<script setup>
import useMessageCenterStore from '@/views/message-center/message-store.js';
import SystemNoticeTable from '@/views/system/notice/components/SystemNoticeTable.vue';

defineOptions({ name: 'AdminHome' });
const { msgUnreadCount } = storeToRefs(useMessageCenterStore());
</script>

<style lang="scss">
#app-main-section:has(.admin-home) {
  padding: 0;

  .ct-scroll.has-scrollbar-y[data-v-c3a2d164]::before,
  .ct-scroll.has-scrollbar-x[data-v-c3a2d164]::after {
    background-color: transparent !important;
  }
}
</style>

<style lang="scss" scoped>
@use '@/views/home/style/index.scss' as *;

:deep(.pagination-container) {
  height: min-content;
}
</style>
