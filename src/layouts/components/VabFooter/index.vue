<script setup>
import { storeToRefs } from 'pinia';

import { $moment } from '@/plugin/tool.js';
import useSettingsStore from '@/store/modules/settings.js';

const fullYear = $moment().year();
const settingsStore = useSettingsStore();
const { title } = storeToRefs(settingsStore);

// 国家法律法规要求显示备案号 实际项目请自行修改为自己的备案信息及域名
const beianShow = ref(false);

onMounted(() => {
  if (location.hostname === '需要替换掉地址') {
    beianShow.value = true;
    // 演示地址禁止调试
    (() => {
      function block() {
        setInterval(() => {
          (function () {
            return false;
          })
            ['constructor']('debugger')
            ['call']();
        }, 50);
      }

      try {
        block();
      } catch (err) {
        console.error(err);
      }
    })();
  }
});
</script>

<template>
  <footer class="vab-footer">
    Copyright
    <svg-icon icon="copyright-line" />
    {{ fullYear }} {{ title }}
    <a v-if="beianShow" class="beian" href="https://beian.miit.gov.cn/#/Integrated/index" target="_blank"> 备案号 </a>
  </footer>
</template>

<style lang="scss" scoped>
.vab-footer {
  display: flex;
  justify-content: center;
  align-items: center;
  height: $base-footer-height;
  padding: 0 $base-gap-lg;
  line-height: $base-footer-height;
  color: rgb(0, 0, 0, 45%);
  background: var(--el-color-white);
  border-top: 1px dashed $base-border-color;

  i {
    margin: 0 5px;
  }

  .beian {
    margin-left: 5px;
    user-select: none;
  }
}
</style>
