<template>
  <div v-loading="loading" class="dept-tree">
    <div class="dept-tree__header">
      <div class="dept-tree__search">
        <el-input
          v-model.trim="keywords"
          :maxlength="64"
          clearable
          placeholder="请输入地区名称"
          @keydown.enter="handleQuery"
          @clear="handleQuery"
        >
          <template #suffix>
            <svg-icon icon="Search" />
          </template>
        </el-input>

        <p class="dept-tree__refresh" @click="handleRefresh">
          <svg-icon icon="Refresh" />
        </p>
      </div>
      <div class="only-level">
        <el-checkbox v-model="isSelfDept" @change="isSelfDeptChange">只查询本级</el-checkbox>
      </div>
    </div>
    <div class="dept-tree__content">
      <el-tree
        v-if="!hideTree"
        ref="elTreeRef"
        :data="deptTreeLabelList"
        :default-expanded-keys="defaultExpandedKeys"
        :expand-on-click-node="false"
        :current-node-key="selectDept"
        :indent="indent"
        :node-key="nodeKeyAlias"
        :props="treeProps"
        :style="{ '--tree-node-indent': indent + 'px' }"
        accordion
        @current-change="currentChange"
      >
        <template #default="{ data, node }">
          <p v-text-tooltip.auto class="el-tree-node__label">{{ data[treeProps.label] }}</p>
        </template>
      </el-tree>
    </div>
  </div>
</template>

<script setup>
import { apiGetSysDeptTreeLabel } from '@/api/system/dept.js';
import useUserStore from '@/store/modules/user.js';

defineOptions({ name: 'DeptTree' });
const emit = defineEmits(['query-handler']);

const selectDept = defineModel('modelValue', { type: String, default: '' });
const isSelfDept = defineModel('isSelfDept', { type: Boolean, default: false });
const treeProps = {
  label: 'name',
  class: (data, node) => `tree-node-level-${node.level}`
};
/* 相邻级节点间的水平缩进，单位为像素 */
const indent = 18;
const nodeKeyAlias = 'id';
let rawDeptTreeLabelList = [];

const deptTreeLabelList = shallowRef([]);
const loading = ref(false);
const keywords = ref('');
const elTreeRef = shallowRef(null);
const defaultExpandedKeys = ref([]);
const hideTree = ref(false);

const loadTreeData = async () => {
  try {
    loading.value = true;
    const { data } = await apiGetSysDeptTreeLabel();
    rawDeptTreeLabelList = data;
    await handleQuery();
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
};

const oldData = {
  keywords: null,
  selectDept: null
};
const handleQuery = async () => {
  if (!!keywords.value && oldData.keywords === keywords.value) return;
  oldData.keywords = keywords.value;
  const { nodeList, targetList } = filterTree(rawDeptTreeLabelList, keywords.value);
  deptTreeLabelList.value = nodeList;
  defaultExpandedKeys.value = [useUserStore().deptId];
  await refreshTree();

  /* 搜索后，选中节点或者勾选节点变更了，则重置选中的节点、勾选的节点 否则 恢复搜索前的节点状态 */
  if (!keywords.value && !!oldData.selectDept && oldData.selectDept !== selectDept.value) {
    selectDept.value = '';
    oldData.selectDept = selectDept.value;
    await queryHandler();
    return;
  }
  oldData.selectDept = selectDept.value;
  await nextTick();
  /* 设置展开 */
  if (!keywords.value) {
    const parentId = elTreeRef.value?.getNode(selectDept.value)?.data?.parentId;
    defaultExpandedKeys.value = [parentId || useUserStore().deptId];
  } else {
    /* 对于搜索出来的结果 最多自动展开10个 以此避免卡顿 */
    defaultExpandedKeys.value = targetList.map((item) => item[nodeKeyAlias]).slice(0, 10);
  }
  /* 设置选中 */
  if (selectDept.value) {
    elTreeRef.value.setCurrentKey(selectDept.value);
  }
};

const isSelfDeptChange = () => {
  queryHandler();
};

const currentChange = async (data) => {
  selectDept.value = data[nodeKeyAlias];
  await nextTick();
  await queryHandler();
};

const refreshTree = async () => {
  hideTree.value = true;
  await nextTick();
  hideTree.value = false;
};

const handleRefresh = async () => {
  await refreshTree();
  await loadTreeData();
};

const queryHandler = async () => {
  await nextTick();
  emit('query-handler', { selectDept: selectDept.value, selfDept: isSelfDept.value });
};

function filterTree(nodes, keyword) {
  if (!keyword) {
    return { nodeList: [...nodes], targetList: [...nodes] };
  }
  const targetList = [];
  const nodeList = nodes.map((item) => _filterTree(item, keyword)).filter(Boolean);

  return { nodeList, targetList };

  function _filterTree(node, keyword) {
    if (!node) return null;

    // 递归遍历子节点，筛选匹配的分支
    const filteredChildren = node.children
      ? node.children.map((child) => _filterTree(child, keyword)).filter(Boolean)
      : [];

    if (node.name.includes(keyword)) {
      targetList.push(node);
    }

    // 如果当前节点匹配，或者子节点中有匹配项，则保留
    if (node.name.includes(keyword) || filteredChildren.length) {
      return { ...node, children: filteredChildren };
    }

    return null;
  }
}

const flatTree = (data) => {
  const _map = new Map();
  _flatTree(data);
  return _map;

  function _flatTree(list) {
    for (const item of list) {
      if (item.children?.length > 0) _flatTree(item.children);
      _map.set(item[nodeKeyAlias], item);
    }
  }
};

onMounted(() => {
  loadTreeData();
});
</script>

<style lang="scss" scoped>
@use 'sass:color';

@mixin set-node-level {
  @for $i from 1 through 5 {
    &.tree-node-level-#{$i} {
      --tree-node-level: #{$i};
    }
  }
}

.dept-tree {
  height: 100%;

  &__header {
    height: 72px;
    background-color: #fff;
    padding-bottom: $base-gap-mini;

    .only-level {
      // text-align: end;
    }

    .dept-tree__search {
      display: flex;
      align-items: center;
      gap: $base-gap-mini;

      .dept-tree__refresh {
        color: $base-color-primary;
        cursor: pointer;
        white-space: nowrap;
        // color: #515A6E;

        &:hover {
          color: var(--el-color-primary-light-5);
        }
      }
    }
  }

  &__content {
    height: calc(100% - 72px);
    margin-right: -10px;
    overflow: auto;

    :deep(.el-tree) {
      --el-tree-node-content-height: 32px;
      --el-tree-node-hover-bg-color: var(--el-color-primary-light-9);

      .el-tree-node {
        @include set-node-level;

        .el-tree-node__content {
          // position: relative;
          // min-width: 200px;
          // width: 100%;

          .el-tree-node__expand-icon {
            width: 22px;
            min-width: 22px;
            height: 22px;
            padding: 0;
            // padding: 0 0 0 calc((var(--tree-node-level, 1) - 1) * var(--tree-node-indent, 18px));
            font-size: 14px;
            box-sizing: content-box;
            // transform: unset;
            // position: absolute;
            // left: 0;

            // svg {
            //   transition: transform var(--el-transition-duration) ease-in-out;
            // }
            //
            // &.expanded {
            //   svg {
            //     transform: rotate(90deg);
            //   }
            // }
            //
            // & + .el-checkbox,
            // & + .el-tree-node__label {
            //   margin-left: 22px;
            // }
          }

          .el-tree-node__label {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }

        &.is-current {
          & > .el-tree-node__content {
            background-color: color.mix(#fff, $base-color-primary, 85%);
            border-radius: 2px;
          }
        }
      }
    }
  }
}
</style>
