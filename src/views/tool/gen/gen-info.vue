<template>
  <InfoContainer :back-to="{ name: 'ToolGenPage' }" hide-scroll>
    <template #header-toolbar-buttons>
      <el-button type="primary" @click="handleGeneration(false)">生成</el-button>
      <el-button type="warning" @click="handleGeneration(true)">覆盖生成</el-button>
    </template>
    <template #content>
      <GenConfig
        ref="genConfigRef"
        v-model="genConfigData"
        @template-change="templateChang"
        @module-change="moduleChange"
      />
      <el-tabs v-model="activeTab">
        <el-tab-pane v-if="showTabs.includes(TEMPLATE_OPT.PAGE.code)" key="page" label="表格生成配置" name="page">
          <!--<div>-->
          <!--  <div style="width: 300px; height: 3000px; margin: auto; background-color: aqua"></div>-->
          <!--</div>-->
          <PageConfig :ref="(el) => (configRef['page'] = el)" :module-name="genConfigData.moduleName" />
        </el-tab-pane>
        <el-tab-pane v-if="showTabs.includes(TEMPLATE_OPT.INFO.code)" key="info" label="详情生成配置" name="info">
          <InfoConfig :ref="(el) => (configRef['info'] = el)" />
        </el-tab-pane>
        <el-tab-pane v-if="showTabs.includes(TEMPLATE_OPT.API.code)" key="api" label="API生成配置" name="api">
          <ApiConfig :ref="(el) => (configRef['api'] = el)" />
        </el-tab-pane>
        <el-tab-pane v-if="showTabs.includes(TEMPLATE_OPT.FORM.code)" key="form" label="表单生成配置" name="form">
          <FormConfig :ref="(el) => (configRef['form'] = el)" :is-form="true" />
        </el-tab-pane>
      </el-tabs>
    </template>
  </InfoContainer>
</template>

<script setup>
import { TEMPLATE_OPT } from '@/meta/code-generation.js';
import { $modal } from '@/plugin/modal.js';
import { deduplication, toCamelCase } from '@/utils/index.js';
import ApiConfig from '@/views/tool/gen/components/ApiConfig.vue';
import FormConfig from '@/views/tool/gen/components/FormConfig.vue';
import GenConfig from '@/views/tool/gen/components/GenConfig.vue';
import {
  InjectKeyApiNameMap,
  InjectKeyGenConfigData,
  InjectKeySwitchTab
} from '@/views/tool/gen/components/generation-code.js';
import InfoConfig from '@/views/tool/gen/components/InfoConfig.vue';
import PageConfig from '@/views/tool/gen/components/PageConfig.vue';
import { getApiImport, getFunctionName } from '@/views/tool/gen/components/utils.js';
import generationConfig from '@/views/tool/gen/generation.config.js';

defineOptions({ name: 'ToolGenInfo' });

const route = useRoute();
const genConfigRef = ref(null);
const configRef = ref({});
const showTabs = ref([]);
const activeTab = ref('');
const genConfigData = ref({
  template: ['page', 'info', 'api'],
  pageDir: '',
  infoDir: '',
  formDir: '',
  apiDir: '',
  moduleName: ''
});

/* 存储按钮的方法 */
const apiNameMap = {
  getList: () => getFunctionName('get', 'page', [genConfigData.value.moduleName]),
  add: () => getFunctionName('add', '', [genConfigData.value.moduleName]),
  edit: () => getFunctionName('edit', '', [genConfigData.value.moduleName]),
  delete: () => getFunctionName('delete', '', [genConfigData.value.moduleName]),
  detail: () => getFunctionName('get', '', [genConfigData.value.moduleName]),
  export: () => `/${genConfigData.value.moduleName}/export`,
  status: () => getFunctionName('', 'status/change', [genConfigData.value.moduleName])
};

/**
 * 切换tab
 * @param val
 */
function switchTab(val) {
  if (activeTab.value !== val) activeTab.value = val;
}

/**
 * 模块名称改变
 * @param val
 */
function moduleChange(val) {
  configRef.value.info && configRef.value.info.setComName(`${genConfigData.value.moduleName}-detail`);
  configRef.value.info && configRef.value.api.setQueryParams({ url: val });
}

/**
 * 模板改变
 * @param val
 */
function templateChang(val) {
  showTabs.value = val || [];
  if (!activeTab.value) activeTab.value = showTabs.value[0];
  if (!showTabs.value.length) activeTab.value = '';
  if (!showTabs.value.includes(activeTab.value)) activeTab.value = showTabs.value[0];
}

async function handleGeneration(isCovered) {
  if (genConfigRef.value.moduleNameIsEditing()) {
    $modal.msgWarning('请先完成模块名称修改');
    return;
  }
  let result = true;
  if (isCovered) {
    await $modal
      .confirm('确认要以“覆盖已有代码”方式生成代码吗')
      .then(() => (result = true))
      .catch(() => (result = false));
  }
  if (!result) return;

  genConfigRef.value
    .validateForm()
    .then(async (genConfig) => {
      const promiseArr = [];
      try {
        for (const item of showTabs.value) {
          const genDir = genConfig[item + 'Dir'];
          const result = await configRef.value[item]['generation'](genDir);
          promiseArr.push(result);
        }
      } catch (err) {
        return Promise.reject(err);
      }
      return Promise.all(promiseArr);
    })
    .then((resArr) => {
      const param = resArr.reduce((acc, cur) => {
        for (const key in cur) {
          for (const obj of cur[key]) {
            acc.push(handleGenerationParam(obj, key, isCovered));
          }
        }
        return acc;
      }, []);

      // 处理参数混合
      const pageParam = param.filter((p) => p.type === TEMPLATE_OPT.PAGE.code)[0];
      const infoParam = param.filter((p) => p.type === TEMPLATE_OPT.INFO.code);
      const apiParam = param.find((p) => p.type === TEMPLATE_OPT.API.code);
      let isInfoPopup = false;

      for (const key in param) {
        /* 设置详情页配置 */
        if (param[key].type === TEMPLATE_OPT.INFO.code) {
          isInfoPopup = param[key].data.config.infoMode === '2';
          /* 配置api名称 */
          if (param[key].data.config.isAdd) {
            param[key].data.config.submitPermissions = `'server:${genConfigData.value.moduleName.replaceAll(
              '_',
              '-'
            )}:add'`;
            param[key].data.config.apiNameMap = { add: apiNameMap.add() };
          }
          if (param[key].data.config.isEdit) {
            param[key].data.config.submitPermissions = `'server:${genConfigData.value.moduleName.replaceAll(
              '_',
              '-'
            )}:edit'`;
            param[key].data.config.apiNameMap = {
              edit: apiNameMap.edit(),
              detail: apiNameMap.detail()
            };
          }
          if (param[key].data.config.isInfo) param[key].data.config.apiNameMap = { detail: apiNameMap.detail() };

          param[key].data.config.apiImport = getApiImport(param[key].data.config.apiNameMap, apiParam);

          if (!!pageParam) {
            param[key].data.config.pageComName = pageParam.data.config.vueComponentName;
          }
        }
        /* 设置列表页配置 */
        if (param[key].type === TEMPLATE_OPT.PAGE.code && !!infoParam) {
          const data = infoParam?.[0]?.data || {};
          param[key].data.info = {
            // 详情弹窗
            isInfoPopup: data.config?.infoMode === '2', // 详情页面
            isInfoPage: data.config?.infoMode === '1',
            comNameCamelCase: data.comNameCamelCase,
            comNameFirstCamelCase: data.comNameFirstCamelCase,
            comImport: data.comImport
          };
          // 获取详情页路由名称
          infoParam.forEach((item) => {
            if (item.data.config.isAdd) {
              param[key].data.info.routeNameAdd = item.data.config.vueComponentName;
            }
            if (item.data.config.isEdit) {
              param[key].data.info.routeNameEdit = item.data.config.vueComponentName;
            }
            if (item.data.config.isInfo) {
              param[key].data.info.routeNameInfo = item.data.config.vueComponentName;
            }
          });

          /* 配置API名称 */
          let apiNameKeys = [
            'getList',
            /* 操作按钮的API方法 */
            ...deduplication(
              param[key].data.config.toolbar.map((item) => item.type),
              param[key].data.config.operation.map((item) => item.type)
            )
          ];
          const hasDataStatus = param[key].data.columns.some((item) => item.field === 'dataStatus');
          if (hasDataStatus) apiNameKeys.push('status');
          /* 若是页面详情则不需要新增，修改api方法 */
          if (param[key].data.info.isInfoPage) {
            apiNameKeys = apiNameKeys.filter((item) => item !== 'edit' && item !== 'add');
          }
          /* 若是弹窗详情则需要获取详情方法 */
          if (param[key].data.info.isInfoPopup) {
            apiNameKeys.push('detail');
          }

          param[key].data.config.apiNameMap = apiNameKeys.reduce((acc, cur) => {
            acc[cur] = apiNameMap[cur]();
            return acc;
          }, {});

          // 获取page api方法 import
          param[key].data.config.apiImport = getApiImport(param[key].data.config.apiNameMap, apiParam);
        }
      }
      if (isInfoPopup) {
        // 如果是详情弹窗 则 移除详情页面
        generationCode(param.filter((item) => item.type !== TEMPLATE_OPT.INFO.code));
        return;
      }
      generationCode(param);
    })
    .catch((err) => {
      console.error(err);
    });
}

/**
 *
 * @param data
 * @param template
 * @param isCovered 是否覆盖已有代码生成
 * @returns {Promise<void>}
 */
function handleGenerationParam(data, template, isCovered) {
  const commonConfig = {};
  const genDir = data.config.dir;
  // 格式化文件名称
  commonConfig.fileName = genDir.replace(/(.*\/)*([^.]+).*/gi, '$2');
  if (commonConfig.fileName === 'index') {
    commonConfig.fileName = genDir.split('/').slice(-2)[0];
  }
  commonConfig.fileNameCamelCase = toCamelCase(commonConfig.fileName);
  commonConfig.fileNameFirstCamelCase = toCamelCase(commonConfig.fileName, true);

  let vueComponentNameStr = data.config.dir.match(/(?<=^src\/views\/)(.*)(?=\.vue)/)?.[0]?.replace(/\/index$/, '-page');

  if (TEMPLATE_OPT.FORM.match(template)) {
    vueComponentNameStr = vueComponentNameStr.split('/').slice(-1)[0];
  }
  commonConfig.vueComponentName = toCamelCase(vueComponentNameStr || '', true);

  // if (TEMPLATE_OPT.PAGE.match(template)) {
  //   commonConfig.commonConfig += 'Page';
  // }

  // 合并配置
  if (!data.config) data.config = {};
  data.config = Object.assign(commonConfig, data.config);

  // 字典去重
  if (data.dictCodes?.length > 2) data.dictCodes = deduplication(data.dictCodes);
  data.config.hasDict = data.dictCodes?.length > 0;

  if (!data || (!genDir && !template)) {
    $modal.msgError('数据错误');
    return;
  }
  return {
    data,
    isCovered: isCovered,
    dir: generationConfig.rootDir + '\\' + genDir.replaceAll('/', '\\'),
    type: template
  };
}

/**
 * 处理 生成
 * @param {{data: object, dir: string, type: string}[]} param
 */
function generationCode(param) {
  fetch('http://localhost:9622/generation-code', {
    method: 'POST',
    headers: {
      'Content-type': 'application/json;charset=utf-8'
    },
    body: JSON.stringify(param)
  })
    .then((response) => response.json())
    .then((res) => {
      if (res.code === 200) {
        $modal.msgSuccess(res.msg);
      } else {
        $modal.msgError(res.msg);
      }
    });
}

onMounted(() => {
  const str = (/^sys_.*/.test(route.query.name) ? route.query.name.match(/(?<=^sys_).*/)?.[0] : route.query.name) || '';
  genConfigData.value.moduleName = str.replaceAll('_', '-');
  genConfigRef.value.synchronizationPath(true);
  moduleChange(genConfigData.value.moduleName);
});

provide(InjectKeySwitchTab, switchTab);
provide(InjectKeyApiNameMap, apiNameMap);
provide(InjectKeyGenConfigData, genConfigData);
</script>

<style lang="scss" scoped>
:deep(.info-container__content) {
  display: flex;
  flex-direction: column;

  .gen-config {
    padding: 0 var(--app-container-gap) var(--app-container-gap);

    .form-card {
      --form-card-padding-vertical: 0;
      --form-card-padding-horizontal: 0;
    }
  }

  & > .el-tabs--top {
    flex: 1;
    padding: 0 var(--app-container-gap);
    overflow: auto;

    & > .el-tabs__content {
      .el-tab-pane {
        height: 100%;

        & > div {
          height: 100%;
        }
      }

      .el-table {
        .el-table__body {
          :deep(td.el-table__cell) {
            height: 50px !important;
          }
        }
      }
    }

    .el-tabs--left {
      height: 100%;

      .el-tabs__nav {
        height: auto;
      }

      .el-tab-pane {
        padding: $base-gap-sm;

        & > div {
          display: flex;
          flex-direction: column;

          form {
            overflow: auto;

            .el-table {
              height: 100%;
            }
          }
        }
      }
    }

    .form-config,
    .api-config {
      display: flex;
      flex-direction: column;
      overflow: auto;
    }

    .form-config {
      form {
        overflow: auto;

        .el-table {
          height: 100%;
        }
      }
    }
  }

  .el-radio:has(+ .el-radio),
  .el-checkbox:has(+ .el-checkbox) {
    margin-right: $base-gap-sm !important;
  }
}
</style>
