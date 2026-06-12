<template>
  <ul class="message-notice">
    <template v-if="msgList.length > 0">
      <li
        v-for="item in msgList"
        :key="item.id"
        :class="{ 'is-read': YES_OR_NO.YES.match(item.readStatus) }"
        class="message-notice-item"
        @click="showMessageContent(item)"
      >
        <div class="message-notice-item__icon"></div>
        <div class="message-notice-item__tag">
          <span>{{ MSG_TYPE.getIntroByCode(item.msgType) }}</span>
        </div>
        <div class="message-notice-item__text">
          {{ item.content }}
        </div>
        <div class="message-notice-item__time">{{ item.createTime }}</div>
      </li>
    </template>
    <li v-else class="empty-tip">暂无数据</li>
  </ul>
  <custom-dialog ref="customDialogRef">
    <p class="message-text">{{ currentMessage }}</p>
  </custom-dialog>
</template>

<script setup>
import { apiSysMessageRead } from '@/api/system/message.js';
import { YES_OR_NO } from '@/meta/base.js';
import { MSG_TYPE } from '@/meta/system.js';
import { useDict } from '@/utils/dict/index.js';
import useMessageCenterStore from '@/views/message-center/message-store.js';

defineOptions({ name: 'MessageNotice' });

const { setMsgUnreadCount } = useMessageCenterStore();
const { msg_type } = useDict('msg_type');
const currentMessage = ref(null);
const customDialogRef = ref(null);

const showMessageContent = (row) => {
  customDialogRef.value.dialogVisible({
    title: row.title,
    hideConfirm: true,
    loadData: async () => {
      currentMessage.value = row.content;
      /* 当前消息是 未读的 */
      if (YES_OR_NO.NO.match(row.readStatus)) {
        await apiSysMessageRead(row.id);
        getList();
        setMsgUnreadCount((count) => count - 1);
      }
    },
    beforeClose: (done) => {
      currentMessage.value = null;
      done();
    }
  });
};
const msgList = ref([]);

const getList = () => {
  apiGetHomeMessageList()
    .then((res) => {
      msgList.value = res.data;
    })
    .catch((err) => {
      console.warn(err);
    });
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
@use 'sass:color';

.message-notice {
  $icon-size: 6px;

  height: 100%;
  overflow: auto;

  $msg-item-gap: $base-gap-sm;

  @mixin item-tag($color) {
    color: color.mix(#fff, $color, 10%);
    background-color: color.mix(#fff, $color, 80%);
  }

  .empty-tip {
    font-size: $base-font-size-sm;
    color: $base-color-text-placeholder;
    text-align: center;
    padding-top: 30px;
  }

  .message-notice-item {
    display: flex;
    align-items: center;
    // padding: 0 0 $base-gap-sm;
    padding: calc($msg-item-gap / 2) calc($msg-item-gap / 2) 0 0;
    line-height: 20px;
    cursor: pointer;
    gap: $msg-item-gap;
    white-space: nowrap;

    &:hover {
      background-color: color.mix(#fff, $base-color-primary, 90%);
    }

    &__icon {
      width: $icon-size;
      height: $icon-size;
      background-color: $base-color-primary;
      border-radius: 50%;
    }

    &__tag {
      padding: 4px 8px;
      border-radius: $base-border-radius-mini;
      @include item-tag($base-color-primary);

      span {
        display: block;
        height: $base-font-size-sm;
        font-size: $base-font-size-sm;
        line-height: 1;
      }
    }

    &__text {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    &__time {
      font-size: $base-font-size-sm;
      font-weight: 400;
      color: $base-color-text-secondary;
    }

    &.is-read {
      .message-notice-item__icon {
        background-color: #ccc !important;
      }
    }
  }
}
</style>
