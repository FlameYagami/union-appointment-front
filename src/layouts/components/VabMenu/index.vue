<template>
  <component :is="menuComponent" v-if="!item.meta.hidden" :item-or-menu="item">
    <template v-if="item.children && item.children.length">
      <vab-menu v-for="route in item.children" :key="`${route.path}_${route.meta.id}`" :item="route" />
    </template>
  </component>
</template>

<script>
import { storeToRefs } from 'pinia';
import { computed, defineComponent } from 'vue';

import useSettingsStore from '@/store/modules/settings.js';

import VabMenuItem from './components/VabMenuItem.vue';
import VabSubMenu from './components/VabSubMenu.vue';

export default defineComponent({
  name: 'VabMenu',
  components: {
    VabMenuItem,
    VabSubMenu
  },
  props: {
    item: { type: Object, required: true },
    layout: { type: String, default: '' }
  },
  setup(props) {
    const settingsStore = useSettingsStore();
    const { collapse } = storeToRefs(settingsStore);

    const menuComponent = computed(() =>
      props.item.children && props.item.children.some((_route) => !_route.meta.hidden) ? 'VabSubMenu' : 'VabMenuItem'
    );

    return {
      collapse,
      menuComponent
    };
  }
});
</script>

<style lang="scss" scoped>
.vab-menu-children-height {
  height: 60vh !important;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 0;
    height: 0;
  }
}
</style>

<!--由于element-plus
bug使用teleported=false会导致多级路由无法显示，故所有菜单必须生成至body下，样式必须放到body下-->
<style lang="scss">
.el-popper.is-light {
  border: 0 !important;
}
</style>
