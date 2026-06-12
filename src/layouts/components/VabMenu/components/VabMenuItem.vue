<script setup>
import { translate } from '@/i18n/index.js';
import { $pub } from '@/plugin/mitter.js';
import useSettingsStore from '@/store/modules/settings.js';
import { getRouterRedirect } from '@/utils/routes.js';
import { isExternal } from '@/utils/validate.js';

defineOptions({ name: 'VabMenuItem' });

const props = defineProps({
  itemOrMenu: { type: Object, required: true }
});

const route = useRoute();
const router = useRouter();

const settingsStore = useSettingsStore();
const { device } = storeToRefs(settingsStore);
const { foldSideBar } = settingsStore;

const handleLink = () => {
  const redirectRoute = getRouterRedirect(props.itemOrMenu);
  let toPath, toRoute;
  try {
    toRoute = router.resolve(redirectRoute);
    toPath = toRoute?.fullPath;
  } catch (e) {
    toPath = redirectRoute.fullPath || redirectRoute.path;
  }

  if (!toPath) return;

  const target = toRoute?.meta?.target || props.itemOrMenu.meta.target;
  if (target === '_blank') {
    // 在新标签页打开
    if (isExternal(toPath)) {
      window.open(toPath);
    } else if (route.name !== redirectRoute.name) {
      window.open(toPath);
    }
  } else {
    if (isExternal(toPath)) {
      window.location.href = toPath;
    } else if (route.name !== redirectRoute.name) {
      if (device.value === 'mobile') foldSideBar();
      router.push(redirectRoute);
    }
  }
};
</script>

<template>
  <el-menu-item :key="`${itemOrMenu.path}_${itemOrMenu.meta.id}`" :index="itemOrMenu.name" @click="handleLink">
    <svg-icon
      v-if="itemOrMenu.meta.icon && itemOrMenu.meta.parentId === '1000000000000000000'"
      :icon="itemOrMenu.meta.icon"
      :title="translate(itemOrMenu.meta.title)"
      class="menu-title-icon"
    />
    <span :title="translate(itemOrMenu.meta.title)">
      {{ translate(itemOrMenu.meta.title) }}
    </span>
    <el-tag v-if="itemOrMenu.meta.badge" effect="dark" type="danger">
      {{ itemOrMenu.meta.badge }}
    </el-tag>
    <span v-if="itemOrMenu.meta.dot" class="vab-dot vab-dot-error">
      <span></span>
    </span>
  </el-menu-item>
</template>

<style lang="scss" scoped>
@use 'sass:math';

:deep(.el-tag) {
  position: absolute;
  right: 20px;
  height: 16px;
  line-height: 16px;
  border: 0;
  padding-left: 4px;
  padding-right: 4px;
}

.vab-dot {
  position: absolute !important;
  right: 20px;
}

.menu-title-icon {
  margin-right: $base-icon-spec;
}
</style>
