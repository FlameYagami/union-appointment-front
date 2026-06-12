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

defineOptions({ name: 'OptimizePagination' });
const props = defineProps({
  getPageApi: { type: Function, required: true },
  queryParams: { type: [Object, Function], required: true },
  idAlias: { type: String, default: 'id' },
  paginationKey: { type: String, default: '_' },
  queryParamsContrastIgnores: { type: Array, default: () => ['pageNum', 'pageSize', 'lastId'] }
});

const emit = defineEmits(['set-data-list']);

const pageSize = defineModel('pageSize', { type: Number, default: 10 });
const pageNum = defineModel('pageNum', { type: Number, default: 1 });

const loading = defineModel('loading', { type: Boolean, default: false });
/** 实际的总数 */
const actualTotal = defineModel('actualTotal', { type: [Number, undefined], default: undefined });

/** pagination 的总数 */
const paginationTotal = ref(0);

const hasTotal = computed(() => !validateUtils.isEmpty(actualTotal.value));

/**
 * @interface PaginationData
 * @property {string[]} lastIdHistoryList - 请求当前页数据的 lastId 参数历史列表
 * @property {number} dataLength - 当前页数据的长度
 * @property {Record<string, any>} queryParams - 请求当前页数据的参数
 * @property {string} lastId - 最后一条数据的 id
 */

/** @type {Map<string, PaginationData>} */
const paginationDataMap = new Map();
const LAST_ID_EMPTY = '0';

/**
 * 获取列表
 * @param {boolean} [isLastPage] - 是否是最后一页
 * @returns {Promise<void>}
 */
async function getListOptimize(isLastPage) {
  loading.value = true;
  /* 做延时处理, 预防数据未及时更新 */
  await nextTick();
  /* 防止外部的参数污染, 所以需要忽略部分参数 */
  const params = {
    ...$lodash.omit(
      props.queryParams instanceof Function ? props.queryParams() : props.queryParams,
      props.queryParamsContrastIgnores
    ),
    pageSize: pageSize.value,
    pageType: '3'
  };

  const paginationData = paginationDataMap.get(props.paginationKey);
  const lastIdHistoryList = paginationData?.lastIdHistoryList || [];
  const oldParams = paginationData?.queryParams || {};

  const paramAreEqual = $lodash.isEqual(
    $lodash.omit(params, props.queryParamsContrastIgnores),
    $lodash.omit(oldParams, props.queryParamsContrastIgnores)
  );

  if (pageSize.value !== oldParams.pageSize) {
    /* pageSize变更-需要重置分页 */
    params.lastId = LAST_ID_EMPTY;
  } else if (pageNum.value - oldParams.pageNum === 1) {
    /* 下一页 */
    params.lastId = paginationData.lastId || LAST_ID_EMPTY;
  } else if (pageNum.value - oldParams.pageNum === -1) {
    /* 上一页 */
    lastIdHistoryList.splice(pageNum.value);
    params.lastId = lastIdHistoryList.pop() || LAST_ID_EMPTY;
  } else if (paramAreEqual) {
    /* 刷新 */
    params.lastId = lastIdHistoryList.pop() || LAST_ID_EMPTY;
  }

  if (!paramAreEqual) {
    /* 请求参数变更-需要重置分页 */
    setActualTotal(undefined);
    params.lastId = LAST_ID_EMPTY;
  }

  /* 第一页需要重置分页 */
  if (pageNum.value === 1 || params.lastId === LAST_ID_EMPTY) {
    pageNum.value = 1;
    params.lastId = LAST_ID_EMPTY;
    lastIdHistoryList.length = 0;
  }

  try {
    const res = await props.getPageApi(params);
    if (params.lastId && params.lastId !== LAST_ID_EMPTY && res.data.length === 0) {
      pageNum.value -= 1;
      await getListOptimize(true);
      return;
    }
    lastIdHistoryList.push(params.lastId);

    const _data = res.data ? [...res.data] : [];

    paginationDataMap.set(props.paginationKey, {
      lastIdHistoryList: lastIdHistoryList,
      queryParams: { ...params, pageNum: pageNum.value },
      dataLength: _data.length,
      lastId: _data.pop()?.[props.idAlias]
    });

    setPaginationTotal(isLastPage);

    emit('set-data-list', res);
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
}

async function getActualTotal({ startLoading, doneLoading }) {
  startLoading instanceof Function && startLoading();
  try {
    const params = {
      ...$lodash.omit(
        props.queryParams instanceof Function ? props.queryParams() : props.queryParams,
        props.queryParamsContrastIgnores
      ),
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
 * @param {boolean} [isLastPage] - 是否是最后一页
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
