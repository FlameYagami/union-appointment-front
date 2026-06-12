<template>
  <div class="optimize-pagination">
    <ct-button type="primary" @click="getActualTotal" plain>{{ hasTotal ? '刷新总数' : '查看总数' }}</ct-button>
    <p v-if="hasTotal">
      共 <span>{{ actualTotal }}</span> 条
    </p>
    <pagination
      v-model:limit="pageSize"
      v-model:page="pageNum"
      :total="paginationTotal"
      background
      layout="sizes,prev,pager,next"
      @pagination="getListOptimize"
    />
  </div>
</template>

<script setup>
import { $lodash } from '@/plugin/tool.js';
import { validateUtils } from '@/utils/validateUtils/index.js';

defineOptions({ name: 'OptimizePaginationCommon' });
const props = defineProps({
  getPageApi: { type: Function, required: true },
  queryParams: { type: [Object, Function], required: true },
  paginationKey: { type: String, default: '_' },
  queryParamsContrastIgnores: { type: Array, default: () => ['pageNum', 'pageSize'] }
});

const emit = defineEmits(['set-data-list']);

const pageSize = defineModel('pageSize', { type: Number, default: 10 });
const pageNum = defineModel('pageNum', { type: Number, default: 1 });
/** 实际的总数 */
const actualTotal = defineModel('actualTotal', { type: [Number, undefined], default: undefined });

const loading = defineModel('loading', { type: Boolean, default: false });

/** pagination 的总数 */
const paginationTotal = ref(0);

const hasTotal = computed(() => !validateUtils.isEmpty(actualTotal.value));

/** @type {Map<string, {queryParams: Record<string, any>, dataLength: number}>}>} */
const paginationDataMap = new Map();

/**
 * 获取列表数据（优化分页）
 * @param isLastPage - 是否是最后一页;
 * @returns {Promise<void>}
 */
async function getListOptimize(isLastPage) {
  loading.value = true;
  /* 做延时处理, 预防数据未及时更新 */
  await nextTick();
  const params = {
    ...(props.queryParams instanceof Function ? props.queryParams() : props.queryParams),
    pageNum: pageNum.value,
    pageSize: pageSize.value,
    pageType: '3'
  };

  const paginationData = paginationDataMap.get(props.paginationKey) || {};
  const oldParams = $lodash.cloneDeep(paginationData.queryParams);

  /* 对比请求参数是否变更 */
  const paramAreEqual = $lodash.isEqual(
    $lodash.omit(oldParams || {}, props.queryParamsContrastIgnores),
    $lodash.omit(params || {}, props.queryParamsContrastIgnores)
  );

  /* 若请求参数变更，则重置实际总数 */
  if (!paramAreEqual && oldParams) setActualTotal(undefined);

  try {
    const res = await props.getPageApi(params);
    if (params.pageNum > 1 && res.data.length === 0) {
      pageNum.value -= 1;
      await getListOptimize(true);
      return;
    }

    paginationDataMap.set(props.paginationKey, {
      ...paginationData,
      queryParams: { ...params },
      dataLength: res.data?.length || 0
    });

    setPaginationTotal(isLastPage);

    emit('set-data-list', res);
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
}

/**
 * 获取实际的总数
 * @param {() => void} startLoading
 * @param {() => void} doneLoading
 * @returns {Promise<void>}
 */
async function getActualTotal({ startLoading, doneLoading }) {
  startLoading instanceof Function && startLoading();
  try {
    const params = {
      ...(props.queryParams instanceof Function ? props.queryParams() : props.queryParams),
      pageType: '2'
    };
    const { total } = await props.getPageApi(params);
    setActualTotal(total);
  } catch (err) {
    console.error(err);
  } finally {
    doneLoading instanceof Function && doneLoading();
  }
}

/**
 * 设置分页器的总数
 * @param {boolean} isLastPage - 是否是最后一页;
 */
function setPaginationTotal(isLastPage) {
  nextTick(() => {
    const paginationData = paginationDataMap.get(props.paginationKey) || {};
    const dataLength = paginationData.dataLength || 0;
    let pTotal;

    if (hasTotal.value) {
      pTotal = actualTotal.value;
    } else if (isLastPage) {
      pTotal = (pageNum.value - 1) * pageSize.value + dataLength;
    } else if (dataLength === pageSize.value) {
      pTotal = pageNum.value * pageSize.value + dataLength;
    } else {
      pTotal = (pageNum.value - 1) * pageSize.value + dataLength;
    }

    paginationTotal.value = pTotal;
  });
}

/**
 * 设置实际的总数
 * @param {number | undefined} total
 */
function setActualTotal(total) {
  actualTotal.value = total;
  setPaginationTotal();
}

watch(
  () => props.paginationKey,
  () => {
    /* 延时处理，防止actualTotal未及时更新 */
    nextTick(() => {
      setPaginationTotal();
    });
  }
);

defineExpose({ getListOptimize });
</script>

<style lang="scss" scoped>
.optimize-pagination {
  display: flex;
  justify-content: flex-end;
  align-items: flex-end;
  gap: $base-gap-md;

  & > p {
    display: flex;
    align-items: center;
    height: 100%;
    padding-top: 10px;

    & > span {
      margin: 0 5px;
    }
  }

  :deep(.el-pager) {
    li {
      &:not(.is-active) {
        display: none;
      }

      &.is-active {
        font-weight: 500;
        color: var(--el-text-color-regular);
        background-color: #fff;
        pointer-events: none;

        &::before {
          content: '第';
          margin-right: 5px;
        }

        &::after {
          content: '页';
          margin-left: 5px;
        }
      }
    }
  }
}
</style>
