<template>
  <div class="app-container">
    <div class="message-center__header">
      <p class="message-center__title">消息中心</p>
      <div class="message-center__header-content">
        <el-button-group>
          <el-button
            v-for="item in msg_type_fil"
            :key="item.value"
            :class="{ 'is-active': item.value === msgType }"
            @click="clickTab(item.value)"
            >{{ item.label }}</el-button
          >
        </el-button-group>

        <el-button plain type="info" icon="Close" class="back-btn" round @click="handleBack">关闭</el-button>
      </div>
    </div>
    <div class="tab-toolbar">
      <div class="tab-toolbar__inner">
        <template v-if="showCheckbox">
          <p @click="handleDelete('all')">全部删除</p>
          <p @click="handleDelete('complete')">完成</p>
          <p @click="handleDelete('cancel')">取消</p>
        </template>
        <template v-else-if="showDeleteInBatches">
          <p @click="showMultipleChoices">批量删除</p>
          <p v-debounce.immediate="{ event: 'click', handler: handleReadAll }">全部已读</p>
        </template>
      </div>
    </div>
    <el-tabs v-model="activeTab">
      <el-tab-pane :key="MESSAGE_TAB.ALL.value" :name="MESSAGE_TAB.ALL.value" :label="MESSAGE_TAB.ALL.label">
        <template #label>{{ !msgCount ? MESSAGE_TAB.ALL.label : `${MESSAGE_TAB.ALL.label}(${msgCount})` }}</template>
        <message-list
          v-if="activeTab === MESSAGE_TAB.ALL.value"
          :ref="(el) => (messageListRefs[activeTab] = el)"
          :msg-type="msgType"
          :show-checkbox="showCheckbox"
        />
      </el-tab-pane>
      <el-tab-pane :key="MESSAGE_TAB.UNREAD.value" :name="MESSAGE_TAB.UNREAD.value" :label="MESSAGE_TAB.UNREAD.label">
        <template #label>{{
          !msgUnreadCount ? MESSAGE_TAB.UNREAD.label : `${MESSAGE_TAB.UNREAD.label}(${msgUnreadCount})`
        }}</template>
        <message-list
          v-if="activeTab === MESSAGE_TAB.UNREAD.value"
          :ref="(el) => (messageListRefs[activeTab] = el)"
          :read-status="YES_OR_NO.NO.code"
          :msg-type="msgType"
          :show-checkbox="showCheckbox"
        />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { apiSysMessageReadAll } from '@/api/system/message.js';
import { YES_OR_NO } from '@/meta/base.js';
import { MSG_TYPE } from '@/meta/system.js';
import { $modal } from '@/plugin/modal.js';
import useTabsStore from '@/store/modules/tabs.js';
import { useDict } from '@/utils/dict/index.js';
import { debounceHandler } from '@/utils/tool/tool.js';
import MessageList from '@/views/message-center/components/MessageList.vue';
import useMessageCenterStore from '@/views/message-center/message-store.js';

defineOptions({ name: 'MessageCenterPage' });

const { delVisitedRoute } = useTabsStore();
const { msgCount, msgUnreadCount } = storeToRefs(useMessageCenterStore());
const { setMsgUnreadCount } = useMessageCenterStore();
const { msg_type } = useDict({ MSG_TYPE });

const msg_type_fil = computed(() => {
  return [{ label: '全部消息', value: 'all' }, ...msg_type.value];
});

const messageListRefs = ref({});

const MESSAGE_TAB = {
  ALL: { label: '全部', value: '1' },
  UNREAD: { label: '未读', value: '2' }
};

const msgType = ref('all');
const activeTab = ref('1');
const showCheckbox = ref(false);
const showDeleteInBatches = computed(() => {
  return true;
  if (activeTab.value === MESSAGE_TAB.ALL.value) return msgCount.value > 0;
  if (activeTab.value === MESSAGE_TAB.UNREAD.value) return msgUnreadCount.value > 0;
});

function clickTab(val) {
  if (msgType.value === val) return;
  msgType.value = val;
}

function showMultipleChoices() {
  showCheckbox.value = true;
}

const handleDelete = debounceHandler(
  (str) => {
    if (str === 'cancel') {
      showCheckbox.value = false;
    } else if (str === 'all' || str === 'complete') {
      messageListRefs.value[activeTab.value]
        .handleDelete(str)
        .then(() => {
          showCheckbox.value = false;
        })
        .catch((err) => {
          console.error(err);
        });
    }
  },
  null,
  true
);

const handleReadAll = () => {
  if (msgUnreadCount.value === 0) return;
  apiSysMessageReadAll()
    .then(() => {
      $modal.msgSuccess('操作成功');
      setMsgUnreadCount(0);
    })
    .catch((err) => {
      console.warn(err);
    });
};

const handleBack = () => {
  delVisitedRoute();
};
</script>

<style scoped lang="scss">
@use 'sass:color';

.app-container {
  .message-center__header {
    height: 76px;

    .message-center__title {
      font-size: $base-font-size-xl;
      font-weight: 900;
      line-height: 20px;
    }

    .message-center__header-content {
      position: relative;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin: 15px 0;

      :deep(.el-button-group) {
        .el-button {
          $btn-size: 26px;

          height: $btn-size;
          color: #666;
          background-color: color.mix(#fff, #666, 94%);
          border: 0;
          border-radius: calc(#{$btn-size} / 2);

          &.is-active {
            color: var(--el-button-active-text-color);
            background-color: var(--el-button-active-bg-color);
          }

          & + .el-button {
            margin-left: $base-gap-lg;
          }
        }
      }

      .back-btn {
        position: absolute;
        top: 0;
        right: 0;
      }
    }
  }

  .tab-toolbar {
    position: relative;

    .tab-toolbar__inner {
      position: absolute;
      top: 10px;
      right: 10px;
      display: flex;
      align-items: center;
      gap: $base-gap-lg;

      p {
        z-index: 20;
        color: $base-color-primary;
        cursor: pointer;
        user-select: none;
      }
    }
  }

  :deep(.el-tabs) {
    --el-tabs-header-height: 35px;

    .el-tabs__header {
      user-select: none;

      .el-tabs__active-bar {
        display: none;
      }

      .el-tabs__item {
        font-size: 16px;
        font-weight: 400;

        &.is-active {
          font-weight: 900;
        }

        & + .el-tabs__item {
          position: relative;

          &::before {
            position: absolute;
            left: 0;
            width: 1px;
            height: 36%;
            background-color: #ccc;
            content: '';
          }
        }
      }
    }

    .el-tabs__content {
      .message-list__inner {
        max-height: calc(var(--app-container-content-height) - 76px - 50px);
        overflow: auto;

        &:has(+ .el-pagination) {
          max-height: calc(var(--app-container-content-height) - 76px - 50px - 52px);
        }
      }
    }
  }
}
</style>
