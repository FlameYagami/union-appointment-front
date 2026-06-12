<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="菜单名称" prop="menuName">
        <el-input
          v-model.trim="queryParams.menuName"
          clearable
          placeholder="请输入菜单名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="dataStatus">
        <el-select v-model="queryParams.dataStatus" clearable placeholder="菜单状态" filterable>
          <el-option v-for="dict in data_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button v-hasPermi="['server:sys-menu:add']" icon="Plus" plain type="primary" @click="handleAdd"
            >新增
          </el-button>
          <el-button icon="Sort" plain type="info" @click="toggleExpandAll">展开/折叠</el-button>
          <el-button v-hasPermi="['*:*:*']" icon="Refresh" plain type="danger" @click="handleMenuRefreshCache"
            >刷新缓存
          </el-button>
        </template>
      </TableToolbar>

      <CustomTable
        v-if="refreshTable"
        v-loading="loading"
        :columns="columns"
        :data="menuList"
        :default-expand-all="isExpandAll"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        hide-serial-number
        operate-col-width="160"
        row-key="id"
      >
        <template #menuIcon="{ row }">
          <svg-icon :icon="row.menuIcon" />
        </template>
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-hasPermi="['server:sys-menu:edit']"
            text="修改"
            icon="Edit"
            @click="handleUpdate(row)"
          />
          <ct-table-operate-button
            v-hasPermi="['server:sys-menu:add']"
            text="新增"
            icon="Plus"
            @click="handleAdd(row)"
          />
          <ct-table-operate-button v-hasPermi="['*:*:*']" text="删除" icon="Delete" @click="handleDelete(row)" />
        </template>
      </CustomTable>
    </div>

    <!-- 添加或修改菜单对话框 -->
    <CustomDialog ref="menuDetailDialogRef" width="800">
      <MenuDetail ref="menuDetailRef" :active-menu-opt="activeMenuOpt" />
    </CustomDialog>
  </div>
</template>

<script setup>
import { addMenu, delMenu, listMenu, updateMenu } from '@/api/system/menu.js';
import { refreshMenuCache } from '@/api/system/menu.js';
import { MENU_TYPE } from '@/meta/system.js';
import { $modal } from '@/plugin/modal.js';
import { useDict } from '@/utils/dict/index.js';
import MenuDetail from '@/views/system/menu/components/MenuDetail.vue';

defineOptions({ name: 'SystemMenuPage' });

const { data_status, menu_type } = useDict('data_status', {
  MENU_TYPE: { meta: MENU_TYPE, colorList: ['primary', 'success', 'warning'] }
});

const menuList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const isExpandAll = ref(false);
const refreshTable = ref(true);
const menuDetailDialogRef = ref(null);
const menuDetailRef = ref(null);

const queryParams = ref({
  menuName: undefined,
  menuShow: undefined
});

const columns = ref([
  { label: '菜单名称', prop: 'menuName', minWidth: 240, align: 'left' },
  { label: '图标', prop: 'menuIcon', width: 80, hideTooltip: true },
  { label: '排序', prop: 'menuOrder', width: 80, hideTooltip: true },
  { label: '类型', prop: 'menuType', width: 80, dictOptions: menu_type },
  { label: '权限标识', prop: 'permissionCode', minWidth: 160 },
  { label: '组件路径', prop: 'menuComponent', minWidth: 160 },
  { label: '状态', prop: 'dataStatus', width: 80, dictOptions: data_status, hideTooltip: true },
  { label: '创建时间', prop: 'createTime', width: 180, hideTooltip: true }
]);

/** 查询菜单列表 */
function getList() {
  loading.value = true;
  listMenu(queryParams.value).then((response) => {
    menuList.value = response.data;
    loading.value = false;
  });
}

/** 搜索按钮操作 */
function handleQuery() {
  getList();
}

/** 展开/折叠操作 */
function toggleExpandAll() {
  refreshTable.value = false;
  isExpandAll.value = !isExpandAll.value;
  nextTick(() => {
    refreshTable.value = true;
  });
}

/** 新增按钮操作 */
function handleAdd(row) {
  menuDetailDialogRef.value.dialogVisible({
    title: '新增菜单',
    loadData: async () => {
      menuDetailRef.value.getTreeSelect(row?.id || '1000000000000000000');
      menuDetailRef.value.setMenuOrder(((row.children?.length || 0) + 1) * 10);
    },
    confirm: (done) => {
      menuDetailRef.value.validate().then((data) => {
        addMenu(data).then(() => {
          $modal.msgSuccess('新增成功');
          getList();
          done();
        });
      });
    }
  });
}

/** 修改按钮操作 */
async function handleUpdate(row) {
  menuDetailDialogRef.value.dialogVisible({
    title: '修改菜单',
    loadData: async () => menuDetailRef.value.getDetail(row.id),
    confirm: (done) => {
      menuDetailRef.value.validate('edit').then((data) => {
        updateMenu(data).then(() => {
          $modal.msgSuccess('修改成功');
          getList();
          done();
        });
      });
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  $modal
    .confirm(`是否确认删除名称为[${row.menuName}]的数据项?`)
    .then(function () {
      return delMenu(row.id);
    })
    .then(() => {
      getList();
      $modal.msgSuccess('删除成功');
    })
    .catch(() => {});
}

/** 刷新缓存按钮操作 */
function handleMenuRefreshCache() {
  refreshMenuCache().then(() => {
    $modal.msgSuccess('刷新成功');
  });
}

const activeMenuOpt = ref([]);
watchEffect(() => {
  // 格式化菜单数据获取激活菜单选项
  activeMenuOpt.value = formatMenu(menuList.value);
  function formatMenu(list, parentPath = '/') {
    return list.reduce((acc, cur) => {
      if (cur.menuType === MENU_TYPE.BUTTON.code || cur.id === '1001000000000000000') return acc;
      const children = cur.children?.length > 0 ? formatMenu(cur.children, cur.menuPath) : null;
      const path = `${parentPath === '/' ? '' : '/' + parentPath}/${cur.menuPath === '/' ? '' : cur.menuPath}`;
      acc.push({
        label: path,
        value: cur.id,
        path: path,
        name: cur.menuName,
        children: children?.length > 0 ? children : null
      });
      return acc;
    }, []);
  }
});

onActivated(() => {
  getList();
});
</script>
