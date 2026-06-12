<script setup>
import { translate } from '@/i18n/index.js';
import useRoutesStore from '@/store/modules/routes.js';
import { getRouterRedirect, handleMatched } from '@/utils/routes.js';

defineOptions({ name: 'VabBreadcrumb' });
const route = useRoute();

const routesStore = useRoutesStore();
const { getRoutes: routes } = storeToRefs(routesStore);

const breadcrumbList = computed(() => {
  return handleMatched(routes.value, route.path).filter((item) => !item.meta.breadcrumbHidden);
});
</script>

<template>
  <el-breadcrumb class="vab-breadcrumb" separator=">">
    <el-breadcrumb-item v-for="(item, index) in breadcrumbList" :key="index" :to="getRouterRedirect(item)">
      <!--:to="{ path: item.redirect || item.path, query: item.query || {} }"-->
      <svg-icon v-if="item.meta.icon" :icon="item.meta.icon" />
      <span v-if="item.meta.title">{{ translate(item.meta.title) }}</span>
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<style lang="scss" scoped>
.vab-breadcrumb {
  min-width: 240px;
  max-width: 260px;
  height: $base-nav-height;
  padding: 0 $base-gap-lg;
  font-size: $base-font-size-md;
  line-height: $base-nav-height;
  overflow: hidden;
  white-space: nowrap;

  :deep() {
    .el-breadcrumb__item {
      .el-breadcrumb__inner {
        font-weight: normal;
        color: #515a6e;
        white-space: nowrap;

        i {
          margin-right: $base-icon-spec;
        }
      }

      &:last-child {
        .el-breadcrumb__inner {
          a {
            color: #999;
          }
        }
      }
    }
  }
}

@media (width <= 1100px) {
  .vab-breadcrumb {
    display: none;
  }
}
</style>
