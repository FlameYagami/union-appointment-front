<script setup>
import { enLocale, zhLocale } from 'src/i18n/index.js';

const route = useRoute();
const { locale: language } = useI18n();

const locale = computed(() => (language.value === 'en' ? enLocale : zhLocale));
</script>
<template>
  <el-config-provider
    :button="{
      autoInsertSpace: true
    }"
    :locale="locale"
  >
    <router-view v-slot="{ Component }">
      <component :is="Component" />
    </router-view>
    <!--<vab-update v-if="pwa" ref="vabUpdateRef" />-->
    <vab-update ref="vabUpdateRef" />
  </el-config-provider>
</template>
