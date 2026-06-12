<template>
  <el-form ref="formRef" :model="formModel" :rules="formRules" label-width="100px">
    <form-card>
      <el-form-item label="角色名称" prop="roleName">
        <el-input
          v-model.trim="formModel.roleName"
          :maxlength="32"
          clearable
          placeholder="请输入角色名称"
          show-word-limit
        />
      </el-form-item>
      <el-form-item prop="roleCode">
        <template #label>
          <el-tooltip content="控制器中定义的角色编码，如：@PreAuthorize(`@ss.isRole('admin')`)" placement="top">
            <el-icon>
              <question-filled />
            </el-icon>
          </el-tooltip>
          角色编码
        </template>
        <el-input
          v-model.trim="formModel.roleCode"
          :disabled="YES_OR_NO.YES.match(formModel.systemData)"
          :maxlength="64"
          clearable
          placeholder="请输入角色编码"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="角色等级" prop="roleLevel">
        <ct-input-number
          v-model="formModel.roleLevel"
          :disabled="YES_OR_NO.YES.match(formModel.systemData)"
          :min="0"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="角色顺序" prop="roleOrder">
        <ct-input-number
          v-model="formModel.roleOrder"
          :disabled="YES_OR_NO.YES.match(formModel.systemData)"
          :min="0"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="状态" prop="dataStatus">
        <el-radio-group v-model="formModel.dataStatus">
          <el-radio v-for="item in data_status" :key="item.value" :label="item.label" :value="item.value" />
        </el-radio-group>
      </el-form-item>
      <el-form-item class="alone-row" label="权限范围" prop="dataScope">
        <el-select v-model="formModel.dataScope" filterable>
          <el-option v-for="item in data_scope" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item class="alone-row menu-permissions" label="菜单权限">
        <div>
          <el-checkbox v-model="menuExpandAll" @change="handleCheckedTreeExpand">展开/折叠</el-checkbox>
          <el-checkbox v-model="menuSelectAll" @change="handleCheckedTreeNodeAll">全选/全不选</el-checkbox>
          <el-checkbox v-model="cascadeChecked">父子联动</el-checkbox>
        </div>
        <el-tree
          ref="menuRef"
          :check-strictly="!cascadeChecked"
          :data="menuOptions"
          :props="{ label: 'name', children: 'children' }"
          empty-text="加载中，请稍候"
          node-key="id"
          show-checkbox
          @check="checkTree"
        />
      </el-form-item>
      <el-form-item class="alone-row" label="备注">
        <el-input
          v-model.trim="formModel.roleDesc"
          :autosize="{ maxRows: 5, minRows: 2 }"
          placeholder="请输入内容"
          type="textarea"
        />
      </el-form-item>
    </form-card>
  </el-form>
</template>

<script setup>
import { getRole, treeLabelSelect } from '@/api/system/role/role.js';
import { YES_OR_NO } from '@/meta/base.js';
import { $modal } from '@/plugin/modal.js';
import { $lodash } from '@/plugin/tool.js';
import { useDict } from '@/utils/dict/index.js';
import { treeToArray } from '@/utils/tool/tool.js';

defineOptions({ name: 'RoleDetail' });

const { data_status, data_scope } = useDict('data_status', 'data_scope');

const menuOptions = ref([]);
const menuExpandAll = ref(false);
const menuSelectAll = ref(false);
const menuRef = ref(null);
const cascadeChecked = ref(true);
const formRef = ref(null);
const formModel = ref({
  cascadeChecked: '1',
  dataStatus: '1',
  dataScope: '',
  menuIds: [],
  roleCode: undefined,
  roleDesc: undefined,
  roleLevel: 100,
  roleName: undefined,
  roleOrder: 1000
});
const formRules = ref({
  roleName: [{ required: true, message: '角色名称不能为空', trigger: 'blur' }],
  roleCode: [{ required: true, message: '角色编码不能为空', trigger: 'blur' }],
  roleOrder: [{ required: true, message: '角色顺序不能为空', trigger: 'blur' }],
  roleLevel: [{ required: true, message: '角色等级不能为空', trigger: 'blur' }],
  dataScope: [{ required: true, message: '角色权限不能为空', trigger: 'change' }]
});

function checkTree(data, { checkedKeys }) {
  const checked = checkedKeys.includes(data.id);
  const node = menuRef.value.getNode(data.id);
  /* 后代节点的集合 */
  const descendantNodes = treeToArray(node?.childNodes || [], { childrenKeyAlias: 'childNodes' });

  /* 非父子关联 */
  if (!cascadeChecked.value) {
    if (checked) {
      /* 勾选 */

      const topNodeList = [];
      /* 获取这一条链上所有的上级节点 */
      let topNode = node.parent;
      while (topNode) {
        topNodeList.push(topNode);
        topNode = topNode.parent;
      }
      topNodeList.pop();

      /* 当前节点的中间状态 */
      let indeterminate =
        node.childNodes?.length > 0 ? descendantNodes.some((item) => item.indeterminate || !item.checked) : false;
      node.indeterminate = indeterminate;

      /* 设置上级节点的勾选及中间状态 */
      for (const _node of topNodeList) {
        _node.checked = true;
        indeterminate = indeterminate || _node?.childNodes.some((item) => item.indeterminate || !item.checked);
        _node.indeterminate = indeterminate;
      }
    } else {
      /* 取消勾选 */
      /* 是否有勾选的后代节点 */
      const hasDescendantNodeChecked = descendantNodes.some((item) => item.checked);
      if (hasDescendantNodeChecked) {
        node.checked = true;
        /* 设置节点的中间状态 */
        checkTree(data, { checkedKeys: [...checkedKeys, node.data.id] });
        $modal.msgWarning('请先取消勾选子级菜单');
      }
    }
  }
}

/** 设置菜单勾选 */
async function setMenuChecked(menuIds) {
  const nodeList = Object.values(menuRef.value.store.nodesMap);
  for (const node of nodeList) {
    if (menuIds.includes(node.data.id)) {
      node.checked = true;
    }
  }

  /* 树形结构中倒数第二级的节点 */
  const secondToLastNode = nodeList.filter(
    (node) => node.childNodes.length > 0 && node.childNodes.every((c) => !c.childNodes?.length)
  );

  for (const node of secondToLastNode) {
    if (node.checked) {
      const descendantNodes = treeToArray(node?.childNodes || [], { childrenKeyAlias: 'childNodes' });

      const topNodeList = [];
      /* 获取这一条链上所有的上级节点 */
      let topNode = node.parent;
      while (topNode) {
        topNodeList.push(topNode);
        topNode = topNode.parent;
      }
      topNodeList.pop();

      /* 当前节点的中间状态 */
      let indeterminate =
        node.childNodes?.length > 0 ? descendantNodes.some((item) => item.indeterminate || !item.checked) : false;
      node.indeterminate = indeterminate;

      /* 设置上级节点的勾选及中间状态 */
      for (const _node of topNodeList) {
        indeterminate = indeterminate || _node?.childNodes.some((item) => item.indeterminate || !item.checked);
        _node.indeterminate = indeterminate;
      }
    }
  }
}

/** 获取勾选的菜单 */
function getMenuChecked() {
  return Array.from(new Set([...menuRef.value.getCheckedKeys(), ...menuRef.value.getHalfCheckedKeys()]).keys());
}

/** 树权限（展开/折叠）*/
async function handleCheckedTreeExpand(value) {
  Object.values(menuRef.value.store.nodesMap).forEach((node) => {
    /* 只对前2级展开,防止一次展开太多导致卡顿 */
    if (node.childNodes.length > 0 && node.level <= 2 && !node.data.disabled) {
      node.expanded = value;
    }
  });
}

/** 树权限（全选/全不选） */
function handleCheckedTreeNodeAll(value) {
  Object.values(menuRef.value.store.nodesMap).forEach((node) => {
    !node.data.disabled && (node.checked = value);
  });
}

/** 查询菜单树结构 */
async function getMenuTreeSelect() {
  const { data } = await treeLabelSelect();
  menuOptions.value = data;
}

function validate() {
  return new Promise((resolve, reject) => {
    const data = $lodash.cloneDeep(formModel.value);
    data.menuIds = getMenuChecked();
    if (data.menuIds && data.length === 0) {
      $modal.msgError('菜单权限不能为空');
      reject();
      return;
    }

    formRef.value.validate((valid) => {
      if (valid) {
        resolve(data);
      } else {
        reject();
      }
    });
  });
}

async function getDetail(id) {
  await getMenuTreeSelect();
  const { data } = await getRole({ id });
  data.roleOrder = Number(data.roleOrder);
  formModel.value = data;
  await setMenuChecked(data.menuIds);
}

defineExpose({
  getMenuTreeSelect,
  getDetail,
  validate
});
</script>

<style lang="scss" scoped>
:deep(.el-form-item) {
  &.menu-permissions {
    .el-form-item__content {
      flex-direction: column;
      align-items: flex-start;
    }
  }
}

:deep(.el-tree) {
  .el-tree-node__content {
    &::before {
      width: 3px;
      height: 100%;
      background-color: $base-border-color;
      content: '';
    }
  }
}
</style>
