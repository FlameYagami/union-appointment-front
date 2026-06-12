<script setup>
import { useCssVar } from '@vueuse/core';

import { translate } from '@/i18n/index.js';
import { LAYOUT } from '@/meta/system.js';
import { $lodash } from '@/plugin/tool.js';
import useSettingsStore from '@/store/modules/settings.js';

const settingsStore = useSettingsStore();
const { theme, device } = storeToRefs(settingsStore);
const { resetTheme, updateTheme, setDefaultTheme } = settingsStore;

const state = reactive({
  drawerVisible: false
});

let oldTheme = null;

watch(
  () => state.drawerVisible,
  (newVal) => {
    if (newVal) {
      oldTheme = $lodash.cloneDeep(theme.value);
    } else if (oldTheme) {
      /* 在关闭抽屉且未保存配置时恢复变更的配置 */
      theme.value = $lodash.cloneDeep(oldTheme);
      oldTheme = null;
    }
  }
);

const themeOptions = ref([
  {
    value: 'blue-black',
    label: '蓝黑'
  },
  {
    value: 'blue-white',
    label: '蓝白'
  },
  {
    value: 'green-black',
    label: '绿黑'
  },
  {
    value: 'green-white',
    label: '绿白'
  },
  {
    value: 'purple-black',
    label: '紫黑'
  },
  {
    value: 'purple-white',
    label: '紫白'
  },
  // {value:'red-black', label:'红黑'},
  // {value:'red-white', label:'红白'},
  {
    value: 'ocean',
    label: '渐变'
  }
]);

const handleOpenTheme = () => {
  state.drawerVisible = true;
};

const updateMenuWidth = () => {
  useCssVar('--el-left-menu-width', ref(null)).value = theme.value.menuWidth;
};

const restoreDefaultTheme = () => {
  resetTheme();
  oldTheme = null;
  state.drawerVisible = false;
  if (document.body.getBoundingClientRect().width - 1 < 992) location.reload();
};

const handleSaveTheme = () => {
  setDefaultTheme(theme.value);
  oldTheme = null;
  state.drawerVisible = false;
  if (document.body.getBoundingClientRect().width - 1 < 992) location.reload();
};

defineExpose({
  handleOpenTheme
});
</script>

<template>
  <el-drawer
    v-model="state.drawerVisible"
    :title="translate('主题配置')"
    append-to-body
    class="vab-drawer"
    direction="rtl"
    size="300px"
  >
    <el-scrollbar height="88vh">
      <el-form ref="form" :model="theme" label-position="left">
        <el-form-item>
          <template #label>
            {{ translate('布局') }}
            <el-tooltip
              :content="translate('布局配置仅' + '在电脑视窗下生效，手机视窗时将' + '默认锁定为纵向布局')"
              effect="dark"
              placement="top"
            >
              <el-icon>
                <QuestionFilled />
              </el-icon>
            </el-tooltip>
          </template>
          <el-select v-model="theme.layout" :disabled="device === 'mobile'" placeholder="请选择">
            <el-option v-for="item in LAYOUT.list" :key="item.code" :label="translate(item.intro)" :value="item.code" />
          </el-select>
        </el-form-item>
        <el-form-item :label="translate('主题')">
          <el-select v-model="theme.themeName" @change="updateTheme">
            <el-option
              v-for="item in themeOptions"
              :key="item.value"
              :label="translate(item.label)"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item class="vab-item-custom">
          <template #label>
            {{ translate('菜单背景') }}
            <el-tooltip
              :content="translate('支持纵向布局、分栏布局、综合布局、常规布局，不支持横向布局、浮动布局')"
              effect="dark"
              placement="top"
            >
              <el-icon>
                <QuestionFilled />
              </el-icon>
            </el-tooltip>
          </template>
          <el-radio-group
            v-model="theme.background"
            :disabled="theme.layout === 'float' || theme.layout === 'horizontal'"
            @change="updateTheme"
          >
            <el-radio-button class="none" label="none" value="none" />
            <el-radio-button class="vab-background" label="vab-background" value="vab-background" />
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="translate('菜单宽度')">
          <el-select
            v-model="theme.menuWidth"
            :disabled="theme.layout === 'float' || theme.layout === 'horizontal'"
            @change="updateMenuWidth"
          >
            <el-option key="266px" label="266px" value="266px" />
            <el-option key="277px" label="277px" value="277px" />
            <el-option key="288px" label="288px" value="288px" />
          </el-select>
        </el-form-item>
        <el-form-item :label="translate('标签')">
          <el-switch v-model="theme.showTabs" />
        </el-form-item>
        <el-form-item>
          <template #label>
            {{ translate('标签图标') }}
            <el-tooltip :content="translate('标签开启时生效')" effect="dark" placement="top">
              <el-icon>
                <QuestionFilled />
              </el-icon>
            </el-tooltip>
          </template>
          <el-switch v-model="theme.showTabsIcon" :disabled="!theme.showTabs" />
        </el-form-item>
        <el-form-item>
          <template #label>
            {{ translate('标签风格') }}
            <el-tooltip :content="translate('标签开启时生效')" effect="dark" placement="top">
              <el-icon>
                <QuestionFilled />
              </el-icon>
            </el-tooltip>
          </template>
          <el-select v-model="theme.tabsBarStyle" :disabled="!theme.showTabs">
            <el-option key="card" :label="translate('卡片')" value="card" />
            <el-option key="smart" :label="translate('灵动')" value="smart" />
            <el-option key="smooth" :label="translate('圆滑')" value="smooth" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <template #label>
            {{ translate('分栏风格') }}
            <el-tooltip :content="translate('分栏布局时生效')" effect="dark" placement="top">
              <el-icon>
                <QuestionFilled />
              </el-icon>
            </el-tooltip>
          </template>
          <el-select v-model="theme.columnStyle" :disabled="theme.layout !== 'column'">
            <el-option key="vertical" :label="translate('纵向')" value="vertical" />
            <el-option key="horizontal" :label="translate('横向')" value="horizontal" />
            <el-option key="card" :label="translate('卡片')" value="card" />
            <el-option key="arrow" :label="translate('箭头')" value="arrow" />
          </el-select>
        </el-form-item>
        <el-form-item :label="translate('头部固定')">
          <el-switch v-model="theme.fixedHeader" :disabled="theme.layout === 'common'" />
        </el-form-item>
        <el-form-item :label="translate('国际化')">
          <el-switch v-model="theme.showLanguage" />
        </el-form-item>
        <el-form-item :label="translate('进度条')">
          <el-switch v-model="theme.showProgressBar" />
        </el-form-item>
        <el-form-item :label="translate('刷新')">
          <el-switch v-model="theme.showRefresh" />
        </el-form-item>
        <el-form-item :label="translate('搜索')">
          <el-switch v-model="theme.showSearch" />
        </el-form-item>
        <el-form-item :label="translate('通知')">
          <el-switch v-model="theme.showNotice" />
        </el-form-item>
        <el-form-item :label="translate('全屏')">
          <el-switch v-model="theme.showFullScreen" />
        </el-form-item>
        <el-form-item :label="translate('锁屏')">
          <el-switch v-model="theme.showLock" />
        </el-form-item>
        <el-form-item :label="translate('页面动画')">
          <el-switch v-model="theme.showPageTransition" />
        </el-form-item>
      </el-form>
    </el-scrollbar>
    <template #footer>
      <el-button type="primary" @click="handleSaveTheme">
        {{ translate('保存') }}
      </el-button>
      <el-button @click="restoreDefaultTheme">
        {{ translate('恢复默认') }}
      </el-button>
    </template>
  </el-drawer>
</template>

<style lang="scss">
@use 'sass:math';

.vab-drawer {
  .el-drawer__header {
    padding: $base-gap-lg $base-gap-lg 0 $base-gap-lg;
    margin-bottom: 0;
  }

  .el-drawer__body {
    padding-right: 0;

    .el-scrollbar__wrap {
      height: calc(100vh - 95px);
      padding-right: $base-gap-lg;

      .el-divider--horizontal {
        margin: $base-gap-lg * 2 0 $base-gap-lg * 2 0;
      }

      .el-form-item {
        display: flex;
        align-items: center;

        &__label {
          align-items: center;
          flex: 1 1;

          i {
            cursor: pointer;
            margin-left: 8px;
          }
        }

        &__content {
          flex: 0 0 auto;
        }

        .el-select {
          width: 100px;
        }

        &.vab-item-custom {
          flex-direction: column;
          align-items: flex-start;
          //display: block !important;
          //height: 130px;
          & > * {
            width: 100%;
          }
        }

        .el-radio-button {
          display: block;
          width: 80px;
          height: 80px;
          margin: 10px;
          border-radius: 5px;
          cursor: pointer;
          float: left;

          &.is-disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          &.is-active {
            box-shadow: 0 0 2px 2px #1890ff;
          }

          .el-radio-button__orig-radio,
          .el-radio-button__inner {
            display: none;
          }

          &.none {
            font-size: 16px;
            font-weight: 580;
            line-height: 80px;
            text-align: center;
            background: #f7f7f7 none;
            background-size: cover;
            font-family: remixicon, sans-serif !important;

            &::before {
              content: '\eace';
            }
          }

          &.vab-background {
            background: url('@/assets/images/theme_images/background-1.png');
            background-size: cover;
          }
        }

        .el-form-item__label {
          justify-content: flex-start;
        }
      }
    }
  }

  .el-drawer__footer {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: $base-z-index + 1;
    padding: math.div($base-gap-lg, 2);
    background: var(--el-color-white);
    border-top: 1px solid $base-border-color;
  }
}
</style>
