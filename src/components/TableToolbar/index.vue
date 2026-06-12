<template>
  <div class="table-toolbar">
    <div class="toolbar-start">
      <slot :refresh-handler="handleRefresh" name="toolbar-start"></slot>
    </div>
    <div class="toolbar-end">
      <el-tooltip v-if="showSearch !== null" :content="showSearch ? '隐藏搜索' : '显示搜索'" placement="top">
        <ct-button circle icon="Search" @click="emits('update:showSearch', !props.showSearch)" />
      </el-tooltip>
      <slot v-if="showRefresh" :handler="handleRefresh" name="refresh-button">
        <el-tooltip content="刷新" placement="top">
          <ct-button circle icon="Refresh" @click="handleRefresh" />
        </el-tooltip>
      </slot>
      <el-tooltip v-if="props.columns?.length > 0" content="显隐列" placement="top">
        <ct-button circle icon="Menu" @click="showColumnController()" />
      </el-tooltip>
    </div>
  </div>
</template>

<script setup>
import { ElCheckbox } from 'element-plus';

import { CacheKey } from '@/config/cache-key.config.js';
import { useCustomDialog } from '@/hooks/useCustomDialog/index.js';
import { $cache } from '@/plugin/cache.js';

defineOptions({ name: 'TableToolbar' });

const props = defineProps({
  showSearch: { type: [Boolean, null], default: null },
  showRefresh: { type: Boolean, default: true },
  columns: { type: Array, default: () => [] },
  search: { type: Boolean, default: true }
});

const emits = defineEmits(['update:showSearch', 'update:columns', 'query-table']);
const route = useRoute();

const cacheKey = CacheKey.ColumnsController;
const columnKey = route.name.toUpperCase();
const transferData = ref([]);
let hideList = [];

function handleRefresh() {
  emits('query-table');
}

// 打开显隐列dialog
function showColumnController() {
  transferData.value = props.columns.map((item) => {
    return {
      prop: item.prop,
      label: item.label,
      show: !item.hide
    };
  });

  if (!transferData.value?.length) return;

  const dialogProps = {
    title: '显隐列',
    width: 300,
    minWidth: 300,
    confirm: columnConfirm,
    beforeClose: (done) => {
      transferData.value = [];
      done();
    }
  };

  useCustomDialog({ dialogProps, content: _getContent, immediate: true });

  async function columnConfirm(done) {
    const hideList = transferData.value.filter((item) => !item.show).map((item) => item.prop);
    visibleChange(hideList);
    /** 设置缓存 **/
    $cache.setCache({
      cacheKey: cacheKey,
      key: columnKey,
      newVal: hideList
    });

    done();
  }

  function _getContent() {
    return h(
      defineComponent({
        name: 'ColumnsController',
        render: () => [
          h('p', { class: 'column-controller-title' }, '是否显示'),
          h('ul', { class: 'column-controller' }, [
            ...transferData.value.map((column) =>
              h(
                'li',
                { class: 'column-controller-item' },
                h(ElCheckbox, {
                  modelValue: column.show,
                  'onUpdate:modelValue': (val) => {
                    column.show = val;
                  },
                  label: column.label,
                  value: true
                })
              )
            )
          ])
        ]
      })
    );
  }
}

const visibleChange = (_hideList) => {
  const list = _hideList || hideList || [];
  const data = props.columns.map((item) => {
    item.hide = list.includes(item.prop);
    return item;
  });

  emits('update:columns', data);
};

onMounted(() => {
  $cache.readCache({
    cacheKey: cacheKey,
    key: columnKey,
    assignment: (val) => {
      visibleChange(val);
    },
    notHasAssignment: () => {
      hideList = props.columns.filter((item) => item.hide).map((item) => item.prop);
    }
  });
});
</script>

<style lang="scss">
.column-controller-title {
  font-size: $base-font-size-md;
  font-weight: 600;
  color: $base-color-text-regular;
}
</style>

<style lang="scss" scoped>
@use 'sass:math';

.table-toolbar {
  display: flex;
  justify-content: space-between;
  width: 100%;
  height: $base-table-toolbar-height;
  background-clip: content-box;
  padding-bottom: math.div($base-gap-lg, 2);

  .toolbar-start,
  .toolbar-end {
    display: flex;
    align-items: center;
    gap: $base-gap-sm;

    :deep(.el-dropdown),
    :deep(.el-button) {
      margin: 0;
    }
  }
}
</style>
