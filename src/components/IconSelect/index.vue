<template>
  <div class="icon-body">
    <el-input v-model.trim="iconName" clearable placeholder="请输入图标名称" @clear="filterIcons" @input="filterIcons">
      <template #suffix><i class="el-icon-search el-input__icon"></i></template>
    </el-input>
    <div class="icon-list">
      <div
        v-for="(item, index) in iconList"
        :key="`${index}_${item}`"
        class="icon-list-item"
        @click="selectedIcon(item)"
      >
        <div class="icon-list-item__inner">
          <svg-icon :icon="item" />
          <span v-text-tooltip.auto.bottom>{{ item }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { $modal } from '@/plugin/modal.js';

import icons from './requireIcons.js';

defineOptions({ name: 'IconSelect' });
const props = defineProps({
  enableCopy: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['selected']);

const iconName = ref('');
const iconList = ref(icons);

function filterIcons() {
  if (iconName.value) {
    iconList.value = icons.filter((item) => item.indexOf(iconName.value) > -1);
  } else {
    iconList.value = icons;
  }
}

function selectedIcon(name) {
  emit('selected', name);
  document.body.click();
  navigator.clipboard;

  if (props.enableCopy) {
    copyText(name);
  }

  reset();
}

function reset() {
  iconName.value = '';
  iconList.value = icons;
}

async function copyText(val) {
  if (navigator.clipboard && navigator.permissions) {
    await navigator.clipboard.writeText(val);
  } else {
    const textArea = document.createElement('textArea');
    textArea.value = val;
    textArea.style.width = '0px';
    textArea.style.position = 'fixed';
    textArea.style.left = '-999px';
    textArea.style.top = '10px';
    textArea.setAttribute('readonly', 'readonly');
    document.body.appendChild(textArea);

    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
  }
  $modal.msgSuccess(`复制[${val}]成功`);
}

defineExpose({
  reset
});
</script>

<style lang="scss" scoped>
.icon-body {
  width: 100%;
  height: 360px;

  & > .el-input {
    margin-bottom: 14px;
  }

  .icon-list {
    display: grid;
    height: calc(100% - 50px);
    padding: 5px;
    grid-auto-rows: min-content;
    gap: 10px;
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
    overflow-y: scroll;

    .icon-list-item {
      position: relative;
      height: 0;
      padding-top: 76%;

      .icon-list-item__inner {
        $color: #{$base-color-text-regular};

        position: absolute;
        top: 0;
        left: 0;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        height: 100%;
        padding: 10px;
        border-radius: 5px;
        box-shadow: 0 0 3px 0 $color inset;
        cursor: pointer;

        &:hover {
          box-shadow: 0 0 3px 0 $color;
        }

        &:active {
          box-shadow: 0 0 3px 1px $color;
        }

        .svg-icon {
          font-size: 20px;
          color: $color;
        }

        span {
          width: 100%;
          font-size: 14px;
          line-height: 1.5;
          color: $color;
          text-align: center;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
}
</style>
