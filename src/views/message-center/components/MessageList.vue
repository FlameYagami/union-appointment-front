<template>
  <div class="message-list">
    <el-checkbox-group v-model="checked" class="message-list__inner">
      <ul>
        <template v-for="item in dataList" :key="item.id">
          <li :class="{ 'is-unread': YES_OR_NO.NO.match(item.readStatus) }" class="message-list__item">
            <div class="message-list__item-inner" @click="handleView(item)">
              <svg-icon class="message-list__item-icon" icon="face-bell" />
              <!--<svg-icon class="message-list__item-icon" icon="face-fill"></svg-icon>-->
              <!--              <p class="message-list__item-title">
                <span class="message-list__item-title-text">{{ item.title }}</span>
                <dict-tag :options="msg_level" :value="item.msgLevel" />
              </p>-->
              <p class="message-list__item-content">
                <span class="unread-dot"></span>
                <span class="message-text">
                  {{ item.content }}
                </span>
              </p>
              <div class="message-list__item-footer">
                <span>{{ MSG_TYPE.getIntroByCode(item.msgType) }}</span>
                <!--<span>{{ item.senderNickname }}[{{ item.senderUsername }}]</span>-->
                <span>{{ item.createTime }}</span>
                <a class="message-list__item-detail-btn">查看详情>></a>
              </div>
            </div>
            <div class="message-list__item-toolbar">
              <el-checkbox v-if="showCheckbox" :value="item.id" />
              <ct-table-operate-button v-else text="删除" icon="Delete" @click="handleDelete(item)" />
            </div>
          </li>
        </template>
      </ul>
    </el-checkbox-group>
    <pagination
      v-show="total > 0"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      :total="total"
      @pagination="getList"
    />
    <custom-dialog ref="customDialogRef">
      <p class="message-text">{{ currentMessage }}</p>
    </custom-dialog>
  </div>
</template>

<script setup>
import { apiDeleteSysMessage, apiGetSysMessagePage, apiSysMessageRead } from '@/api/system/message.js';
import { YES_OR_NO } from '@/meta/base.js';
import { MSG_LEVEL, MSG_TYPE } from '@/meta/system.js';
import { $modal } from '@/plugin/modal.js';
import { useDict } from '@/utils/dict/index.js';
import useMessageCenterStore from '@/views/message-center/message-store.js';

defineOptions({ name: 'MessageList' });

const props = defineProps({
  readStatus: {
    type: String,
    default: ''
  },
  msgType: {
    type: String,
    default: ''
  },
  showCheckbox: {
    type: Boolean,
    default: false
  }
});

const { msg_level } = useDict({
  MSG_LEVEL: {
    meta: MSG_LEVEL,
    colorList: ['primary', 'info', 'warning', 'danger']
  }
});

const { setMsgCount, setMsgUnreadCount } = useMessageCenterStore();
const customDialogRef = ref(null);
const total = ref(10);
const queryParams = ref({
  pageSize: 10,
  pageNum: 1,
  /* 开始日期 */
  startTime: '',
  /* 结束日期 */
  endTime: '',
  /* 消息级别(1:ALL, 2:INFO, 3:WARN, 4:ERROR) */
  msgLevel: '',
  /* 消息类型(1:系统消息, 2:审核消息, 3:任务通知, 99:其他消息) */
  msgType: '',
  /* 消息读取状态(1:已读, 0:未读) */
  readStatus: '',
  /* 消息标题 */
  title: ''
});
const dataList = ref([]);
const currentMessage = ref(null);
const checked = ref([]);

function getList() {
  apiGetSysMessagePage(queryParams.value).then((res) => {
    dataList.value = res.data;
    total.value = res.total;
    if (props.readStatus === YES_OR_NO.NO.code) {
      setMsgUnreadCount(total.value);
    } else {
      setMsgCount(total.value);
    }
  });
}

watch(
  () => props.msgType,
  (newVal) => {
    queryParams.value.msgType = newVal === 'all' ? '' : newVal;
    getList();
  }
);

function handleView(row) {
  customDialogRef.value.dialogVisible({
    title: row.title,
    hideConfirm: true,
    loadData: async () => {
      currentMessage.value = row.content;
      if (YES_OR_NO.NO.match(row.readStatus)) {
        await apiSysMessageRead(row.id);
        getList();
        /* 当前tab是全部 则需要设置未读数量 */
        if (!YES_OR_NO.NO.match(props.readStatus)) {
          setMsgUnreadCount((count) => count - 1);
        }
      }
    },
    beforeClose: (done) => {
      currentMessage.value = null;
      done();
    }
  });
}

function handleDelete(row) {
  return new Promise((resolve, reject) => {
    let idList,
      text,
      deleteUnreadCount = 0;
    if (row?.id) {
      idList = [row.id];
      text = `[${row.title}]`;
      deleteUnreadCount = 1;
    } else if (row === 'all') {
      idList = dataList.value.map((item) => item.id);
      deleteUnreadCount = idList.length;
      text = '当前页的全部';
      if (!idList.length) {
        console.warn('当前页面没有任何消息');
        return;
      }
    } else {
      idList = [...checked.value];
      dataList.value.forEach((item) => {
        if (idList.indexOf(item.id) > -1) {
          deleteUnreadCount++;
        }
      });
      text = '勾选的';
      if (props.showCheckbox && !idList.length) {
        reject();
        return $modal.msgWarning('请勾选要删除的消息');
      }
    }
    $modal
      .confirm(`确认删除${text}消息吗?`)
      .then(() => apiDeleteSysMessage(idList))
      .then(() => getList())
      .then(() => {
        if (deleteUnreadCount === -1) {
          setMsgUnreadCount(0);
        } else {
          setMsgUnreadCount((count) => count - deleteUnreadCount);
        }
        resolve();
      })
      .catch(() => {});
  });
}

function getChecked() {
  return checked.value;
}

onMounted(() => {
  queryParams.value.readStatus = props.readStatus;
  getList();
});

defineExpose({
  getChecked,
  handleDelete
});
</script>

<style scoped lang="scss">
@use 'sass:color';

.message-list {
  .message-list__inner {
    font-size: unset;
    line-height: unset;

    .message-list__item {
      position: relative;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: $base-gap-lg $base-gap-lg $base-gap-lg;
      cursor: pointer;

      $item-icon-size: 32px;

      .message-list__item-inner {
        display: grid;
        align-items: center;
        flex: 1;
        gap: 5px $base-gap-sm;

        /* grid-template-areas:
          'icon title'
          'icon content'
          'icon footer'; */
        grid-template-areas:
          'icon content'
          'icon footer';
        grid-template-columns: auto 1fr auto;

        .message-list__item-icon {
          width: $item-icon-size;
          height: $item-icon-size;
          color: $base-color-primary;
          background-color: color.mix(#fff, $base-color-primary, 80%);
          border-radius: 50%;
          grid-area: icon;
        }

        .message-list__item-title {
          display: flex;
          align-items: center;
          gap: 10px;
          grid-area: title;

          .message-list__item-title-text {
            font-weight: 900;
            line-height: 16px;
          }

          .dict-tag {
            :deep(.el-tag) {
              padding: 2px 5px;
            }
          }
        }

        .message-list__item-content {
          display: flex;
          justify-content: unset;
          align-items: center;
          width: 100%;
          font-size: 14px;
          font-weight: 600;
          line-height: 16px;
          grid-area: content;

          .message-text {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 1;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }

        .message-list__item-footer {
          display: flex;
          align-items: center;
          color: $base-color-text-secondary;
          grid-area: footer;

          & > span {
            display: inline-flex;
            align-items: center;
            padding: 0 15px;
            font-size: $base-font-size-sm;
            line-height: 14px;

            & + span {
              position: relative;

              &::before {
                position: absolute;
                left: 0;
                width: 1px;
                height: 12px;
                background-color: $base-color-text-placeholder;
                content: '';
              }
            }

            &:first-child {
              padding-left: 0;
            }
          }

          .message-list__item-detail-btn {
            font-size: $base-font-size-sm;
            color: $base-color-primary;
            user-select: none;

            &:active {
              color: color.mix(#fff, $base-color-primary, 40%);
            }
          }
        }
      }

      .message-list__item-toolbar {
        display: flex;
        align-items: center;
        gap: 15px;

        :deep(.el-checkbox__label) {
          display: none !important;
        }
      }

      & + .message-list__item {
        &::before {
          position: absolute;
          top: 0;
          right: 0;
          display: block;
          width: 100%;
          height: 1px;
          background-color: #eee;
          content: '';
        }
      }

      &.is-unread {
        .message-list__item-content {
          .unread-dot {
            display: inline-flex;
            align-items: center;
            height: 100%;

            &::before {
              $unread-icon-size: 4px;

              display: inline-block;
              width: $unread-icon-size;
              height: $unread-icon-size;
              background-color: red;
              border-radius: 50%;
              box-shadow: 0 0 3px 0 red;
              content: '';
              margin-right: 6px;
            }
          }
        }
      }
    }
  }
}

.message-text {
  line-height: 1.5;
}
</style>
