<template>
  <el-form ref="formRef" :model="formModel" :rules="formRules" label-width="100px">
    <el-form-item class="alone-row" label="上级菜单">
      <el-tree-select
        v-model="formModel.parentId"
        :data="menuOptions"
        :props="{ value: 'id', label: 'name', children: 'children', disabled: 'disabled' }"
        :default-expanded-keys="[formModel.parentId]"
        check-strictly
        filterable
        placeholder="选择上级菜单"
        value-key="id"
      />
    </el-form-item>
    <el-form-item class="alone-row" label="菜单类型" prop="menuType">
      <el-radio-group v-model="formModel.menuType">
        <el-radio v-for="item in MENU_TYPE.list" :key="item.code" :label="item.intro" :value="item.code" />
      </el-radio-group>
    </el-form-item>

    <div
      :class="{ 'is-menu-button': formModel.menuType === MENU_TYPE.BUTTON.code && allowedAddButton }"
      class="menu-detail__content"
    >
      <template v-for="(item, index) in formModel.sysMenuBases" :key="`${index}_${item.key}`">
        <FormCard v-if="formModel.menuType === MENU_TYPE.BUTTON.code || index === 0">
          <el-form-item
            v-if="formModel.menuType !== MENU_TYPE.BUTTON.code"
            :prop="`sysMenuBases.${index}.menuIcon`"
            class="alone-row select-icon-popover"
            label="菜单图标"
          >
            <el-popover
              :visible="showChooseIcon"
              :width="660"
              placement="bottom-start"
              popper-class="select-icon-popover"
            >
              <template #reference>
                <el-input
                  v-model.trim="item.menuIcon"
                  :maxlength="32"
                  placeholder="点击选择图标"
                  show-word-limit
                  clearable
                  @click="handleClick"
                >
                  <template #prefix>
                    <svg-icon
                      v-if="item.menuIcon"
                      :icon="item.menuIcon"
                      class="el-input__icon"
                      style="width: 16px; height: 32px"
                    />
                    <el-icon v-else style="width: 16px; height: 32px">
                      <search></search>
                    </el-icon>
                  </template>
                </el-input>
              </template>
              <IconSelect ref="iconSelectRef" @selected="selected($event, index)" />
            </el-popover>
          </el-form-item>

          <el-form-item :prop="`sysMenuBases.${index}.menuName`" :rules="formRules.menuName" label="菜单名称">
            <el-input
              v-model.trim="item.menuName"
              :maxlength="32"
              placeholder="请输入菜单名称"
              show-word-limit
              clearable
            />
          </el-form-item>

          <el-form-item :prop="`sysMenuBases.${index}.menuOrder`" :rules="formRules.menuOrder" label="显示排序">
            <ct-input-number v-model="item.menuOrder" :min="1" controls />
          </el-form-item>

          <el-form-item
            v-if="formModel.menuType !== MENU_TYPE.BUTTON.code"
            :prop="`sysMenuBases.${index}.menuPath`"
            :rules="formRules.menuPath"
          >
            <template #label>
              <el-tooltip
                content="访问的路由地址，如：`user`，如外网地址需内链访问则以`http(s)://`开头"
                placement="top"
              >
                <el-icon>
                  <question-filled />
                </el-icon>
              </el-tooltip>
              路由地址
            </template>
            <el-input
              v-model.trim="item.menuPath"
              :maxlength="64"
              placeholder="请输入路由地址"
              show-word-limit
              clearable
            />
          </el-form-item>

          <el-form-item
            v-if="formModel.menuType !== MENU_TYPE.DIRECTORY.code"
            :prop="`sysMenuBases.${index}.permissionCode`"
          >
            <template #label>
              <el-tooltip
                content="控制器中定义的权限字符，如：@PreAuthorize(`@ss.hasPermi('system:user:list')`)"
                placement="top"
              >
                <el-icon>
                  <question-filled />
                </el-icon>
              </el-tooltip>
              权限字符
            </template>
            <el-input
              v-model.trim="item.permissionCode"
              :maxlength="64"
              placeholder="请输入权限标识"
              show-word-limit
              clearable
            />
          </el-form-item>
          <el-form-item v-if="formModel.menuType === MENU_TYPE.MENU.code" :prop="`sysMenuBases.${index}.menuComponent`">
            <template #label>
              <el-tooltip content="访问的组件路径，如：`system/user/index`，默认在`views`目录下" placement="top">
                <el-icon>
                  <question-filled />
                </el-icon>
              </el-tooltip>
              组件路径
            </template>
            <el-input
              v-model.trim="item.menuComponent"
              :maxlength="500"
              placeholder="请输入组件路径"
              show-word-limit
              clearable
            />
          </el-form-item>
          <el-form-item v-if="formModel.menuType === MENU_TYPE.MENU.code" :prop="`sysMenuBases.${index}.query`">
            <el-input v-model.trim="item.query" maxlength="255" placeholder="请输入路由参数" />
            <template #label>
              <el-tooltip content='访问路由的默认传递参数，如：`{"id": 1, "name": "gk"}`' placement="top">
                <el-icon>
                  <question-filled />
                </el-icon>
              </el-tooltip>
              路由参数
            </template>
          </el-form-item>
          <el-form-item
            v-if="formModel.menuType === MENU_TYPE.MENU.code"
            :prop="`sysMenuBases.${index}.activeName`"
            class="alone-row"
          >
            <template #label>
              <el-tooltip content="激活的路由, 如: `/system/dict/dict-page` 默认为当前路由" placement="top">
                <el-icon>
                  <question-filled />
                </el-icon>
              </el-tooltip>
              激活路由
            </template>
            <el-tree-select
              v-model="item.activeName"
              :data="activeMenuOpt"
              check-strictly
              filterable
              placeholder="选择激活路由"
              class="active-name-tree"
              clearable
            >
              <template #default="{ data }">
                <span>{{ data.name }}</span>
                <span>{{ data.path }}</span>
              </template>
            </el-tree-select>
          </el-form-item>
          <el-form-item v-if="formModel.menuType !== MENU_TYPE.BUTTON.code" :prop="`sysMenuBases.${index}.dataStatus`">
            <template #label>
              <el-tooltip content="选择停用则路由将不会出现在侧边栏，也不能被访问" placement="top">
                <el-icon>
                  <question-filled />
                </el-icon>
              </el-tooltip>
              菜单状态
            </template>
            <el-radio-group v-model="item.dataStatus">
              <el-radio v-for="item in data_status" :key="item.value" :label="item.label" :value="item.value" />
            </el-radio-group>
          </el-form-item>

          <el-form-item v-if="formModel.menuType !== MENU_TYPE.BUTTON.code" :prop="`sysMenuBases.${index}.menuShow`">
            <template #label>
              <el-tooltip content="选择隐藏则路由将不会出现在侧边栏，但仍然可以访问" placement="top">
                <el-icon>
                  <question-filled />
                </el-icon>
              </el-tooltip>
              显示状态
            </template>
            <el-radio-group v-model="item.menuShow">
              <el-radio v-for="item in show_status" :key="item.value" :label="item.label" :value="item.value" />
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="formModel.menuType === MENU_TYPE.MENU.code" :prop="`sysMenuBases.${index}.menuCached`">
            <template #label>
              <el-tooltip content="选择是则会被`keep-alive`缓存，需要匹配组件的`name`和地址保持一致" placement="top">
                <el-icon>
                  <question-filled />
                </el-icon>
              </el-tooltip>
              缓存状态
            </template>
            <el-radio-group v-model="item.menuCached">
              <el-radio label="缓存" value="1" />
              <el-radio label="不缓存" value="0" />
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="formModel.menuType !== MENU_TYPE.BUTTON.code" :prop="`sysMenuBases.${index}.innerLink`">
            <template #label>
              <el-tooltip content="选择是内链则路由地址需要以`http(s)://`开头" placement="top">
                <el-icon>
                  <question-filled />
                </el-icon>
              </el-tooltip>
              链接类型
            </template>
            <el-radio-group v-model="item.innerLink">
              <el-radio label="内链" value="1" />
              <el-radio label="外链" value="0" />
            </el-radio-group>
          </el-form-item>
          <el-form-item :prop="`sysMenuBases.${index}.menuOpen`">
            <template #label>
              <el-tooltip content="开放给超管的菜单将不会出现在角色设置中的菜单列表当中" placement="top">
                <el-icon>
                  <question-filled />
                </el-icon>
              </el-tooltip>
              菜单开放
            </template>
            <el-radio-group v-model="item.menuOpen">
              <el-radio label="全部" value="1" />
              <el-radio label="超管" value="0" />
            </el-radio-group>
          </el-form-item>
          <div v-if="formModel.menuType === MENU_TYPE.BUTTON.code && allowedAddButton" class="editable-icon">
            <el-icon v-if="index === 0" @click="handleAddButton">
              <Plus />
            </el-icon>
            <el-icon v-if="index !== 0" @click="handleRemoveButton(index)">
              <Delete />
            </el-icon>
          </div>
        </FormCard>
      </template>
    </div>
  </el-form>
</template>

<script setup>
import { ref } from 'vue';

import { getMenu, listTeeLabelMenu } from '@/api/system/menu.js';
import IconSelect from '@/components/IconSelect/index.vue';
import { MENU_TYPE } from '@/meta/system.js';
import { $lodash, $moment } from '@/plugin/tool.js';
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'MenuDetail' });

const props = defineProps({
  activeMenuOpt: {
    type: Array,
    default: () => []
  }
});
const { show_status, data_status } = useDict('show_status', 'data_status');

const allowedAddButton = ref(true);
const formModel = ref({
  menuType: MENU_TYPE.DIRECTORY.code,
  parentId: 0,
  sysMenuBases: [
    {
      /** 激活名称 **/
      activeName: '',
      /** 菜单状态(1:正常, 0:停用) **/
      dataStatus: '1',
      /** 是否为内部链接(1:是, 0:否) **/
      innerLink: '1',
      /** 菜单缓存(1:是, 0:否) **/
      menuCached: '1',
      /** 菜单组件 **/
      menuComponent: '',
      /** 菜单图标 **/
      menuIcon: '',
      /** 菜单名称 **/
      menuName: '',
      /** 菜单开放(1:是, 0:否) **/
      menuOpen: '1',
      /** 菜单排序 **/
      menuOrder: 10,
      /** 菜单地址 **/
      menuPath: '',
      /** 菜单显示(1:是, 0:否) **/
      menuShow: '1',
      /** 权限标识 **/
      permissionCode: ''
    }
  ]
});
const formRules = ref({
  menuName: [{ required: true, message: '菜单名称不能为空', trigger: 'blur' }],
  menuOrder: [{ required: true, message: '菜单顺序不能为空', trigger: 'blur' }],
  menuPath: [{ required: true, message: '路由地址不能为空', trigger: 'blur' }]
});
const formRef = ref(null);
const iconSelectRef = ref(null);
const menuOptions = ref([]);
const showChooseIcon = ref(false);

watch(
  () => formModel.value.menuType,
  (newVal, oldVal) => {
    if (oldVal === MENU_TYPE.BUTTON.code && newVal !== MENU_TYPE.BUTTON.code) {
      formModel.value.sysMenuBases = [formModel.value.sysMenuBases[0]];
    }
  }
);

function getTreeSelect(parentId) {
  menuOptions.value = [];
  if (parentId) formModel.value.parentId = parentId;
  return listTeeLabelMenu().then((res) => {
    menuOptions.value.push({
      id: '1000000000000000000',
      name: '主类目录',
      children: res.data
    });
  });
}

async function getDetail(id) {
  await getTreeSelect();
  return getMenu({ id }).then((res) => {
    allowedAddButton.value = false;
    const sysMenuBasesKeys = Object.keys(formModel.value.sysMenuBases[0]);
    Object.keys(res.data).forEach((key) => {
      if (sysMenuBasesKeys.includes(key) || key === 'id') {
        formModel.value.sysMenuBases[0][key] = res.data[key];
      } else {
        formModel.value[key] = res.data[key];
      }
    });
  });
}

let cancelWindowClick = null;

function handleClick() {
  if (showChooseIcon.value) return;
  showChooseIcon.value = true;

  setTimeout(() => {
    cancelWindowClick = useEventListener(window, 'click', (event) => {
      const formContent = document.querySelector(' .el-form-item.select-icon-popover > .el-form-item__content');
      const selectIconPopover = document.querySelector(' .el-popover.select-icon-popover');
      if (!formContent.contains(event.target) && !selectIconPopover.contains(event.target)) {
        showChooseIcon.value = false;
        cancelWindowClick();
      }
    });
  }, 500);
}

/** 选择图标 */
function selected(name, index) {
  formModel.value.sysMenuBases[index].menuIcon = name;
  showChooseIcon.value = false;
  cancelWindowClick();
}

function handleAddButton() {
  const lastOrder = formModel.value.sysMenuBases[formModel.value.sysMenuBases.length - 1].menuOrder;
  formModel.value.sysMenuBases.push({
    activeName: '',
    dataStatus: '1',
    innerLink: '',
    menuCached: '',
    menuComponent: '',
    menuIcon: '',
    menuName: '',
    menuOpen: '1',
    menuOrder: lastOrder + 10,
    menuPath: '',
    menuShow: '',
    permissionCode: '',
    key: $moment().valueOf()
  });
}

function handleRemoveButton(index) {
  formModel.value.sysMenuBases.splice(index, 1);
}

const setMenuOrder = (order) => {
  formModel.value.sysMenuBases[0].menuOrder = order;
};

function validate(status) {
  return formRef.value.validate().then(() => {
    let param = $lodash.cloneDeep(formModel.value);
    param.sysMenuBases = param.sysMenuBases.map((item) => {
      delete item.key;
      return item;
    });

    if (status === 'edit') {
      param = Object.assign(param, param.sysMenuBases[0]);
      delete param.sysMenuBases;
    }
    return param;
  });
}

defineExpose({
  getTreeSelect,
  getDetail,
  validate,
  setMenuOrder
});
</script>

<style lang="scss" scoped>
:deep(.menu-detail__content) {
  &.is-menu-button {
    .form-card {
      .form-card__content {
        display: flex;

        &:has(> .el-form-item.is-error) {
          .editable-icon,
          .el-form-item {
            padding-bottom: $base-gap-md;
          }
        }

        .el-form-item {
          flex-direction: column;
          flex: 1;

          .el-form-item__label {
            display: none;
          }

          &:nth-child(1) {
            order: 1;
          }

          &:nth-child(2) {
            order: 3;
            flex: none;
            width: 100px;
          }

          &:nth-child(3) {
            order: 2;
          }

          &:nth-child(4) {
            order: 4;
            flex: none;
            width: fit-content;

            .el-radio {
              margin: 0;

              & + .el-radio {
                margin-left: $base-gap-lg;
              }
            }
          }
        }

        .editable-icon {
          display: flex;
          flex-direction: column;
          order: 10;
          flex: none;
          width: fit-content;
          color: var(--el-color-primary);
          cursor: pointer;
          margin-top: auto;

          i {
            height: var(--el-component-size);
            font-size: 18px;
            line-height: var(--el-component-size);
          }
        }
      }

      &:first-child {
        .el-form-item__label {
          display: flex !important;
          justify-content: flex-start;
        }

        .editable-icon {
          margin-top: 0;
        }
      }
    }
  }

  & > .form-card + .form-card {
    margin-top: $base-gap-sm;
  }
}

:deep(.el-form-item) {
  .el-form-item__label {
    & > .el-icon {
      margin-right: $base-icon-spec;
    }
  }
}
</style>

<style lang="scss">
.active-name-tree {
  .el-tree-node__content {
    --el-tree-node-content-height: 42px;

    .el-select-dropdown__item {
      display: flex;
      flex-direction: column;
      justify-content: center;
      height: var(--el-tree-node-content-height);
      line-height: var(--el-tree-node-content-height);
      gap: 3px;

      span {
        height: 16px;
        font-size: 14px;
        font-weight: 800;
        line-height: 16px;

        & + span {
          height: 14px;
          font-weight: 400;
          line-height: 14px;
          color: #9a9a9a;
        }
      }
    }
  }
}
</style>
