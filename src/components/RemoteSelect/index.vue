<template>
  <!--:loading="loading && loadMode !== 'scroll'"-->
  <el-select
    v-model="selectValue"
    v-select-load:select-scroll-load="{ load: scrollLoad }"
    :placeholder="placeholder"
    remote
    :remote-method="remoteMethod"
    clearable
    filterable
    popper-class="select-scroll-load"
    @visible-change="visibleChange"
  >
    <el-option
      v-for="item in options"
      :key="item[selectProps.valueAlias]"
      :label="item[selectProps.labelAlias]"
      :value="item[selectProps.valueAlias]"
    >
      <template #default>
        <slot :option="item" name="option-default"></slot>
      </template>
    </el-option>
    <el-option v-if="lastOptionLabel" :label="lastOptionLabel" class="last-option-tip" disabled value="none" />
  </el-select>
</template>

<script setup>
import selectLoad from '@/components/RemoteSelect/select-load.js';
import { $lodash } from '@/plugin/tool.js';
import { debounceHandler } from '@/utils/tool/tool.js';

defineOptions({ name: 'RemoteSelect' });

const props = defineProps({
  /**
   * @interface RemoteSelectProps
   * @property {string?} labelAlias label别名
   * @property {string?} valueAlias value别名
   * @property {string?} keywordsAlias 关键字别名
   */

  /**
   * 选择器的属性配置
   * @type {RemoteSelectProps}
   * */
  remoteSelectProps: { type: Object, default: () => ({}) },
  /** 额外的参数 */
  remoteParams: { type: Object, default: () => ({}) },
  /** 请求数据的方法 */
  queryApi: {
    type: Function,
    default: () => () => {}
  },
  /** 格式化选项的方法 */
  formatOptions: { type: Function, default: (_) => _ },
  placeholder: { type: String, default: '' },
  /** 每次请求的数量 */
  limit: { type: Number, default: 15 }
});

const selectValue = defineModel('modelValue', { required: true, type: [String, Number, undefined] });

const vSelectLoad = selectLoad;

const selectProps = { labelAlias: 'label', valueAlias: 'value', keywordsAlias: '', ...props.remoteSelectProps };

const options = ref([]);
const queryParams = ref({
  pageNum: 1,
  pageSize: props.limit
});
const loading = ref(false);
let optionsTotal = 0;

/**
 * 加载模式
 * @type {Ref<UnwrapRef<'reset' | 'search' | 'scroll'>>}
 */
const loadMode = ref('reset');

const lastOptionLabel = computed(() => {
  return unref(loading)
    ? unref(loadMode) === 'scroll'
      ? '加载中'
      : ''
    : unref(options).length > 0 && unref(options).length >= optionsTotal
      ? '到底了'
      : '无数据';
});

function format(data) {
  if (props.formatOptions instanceof Function) {
    return props.formatOptions(data, selectProps);
  } else {
    throw new Error('formatOptions 必须是一个函数');
  }
}

/**
 * 获取选项数据
 */
async function getOptions() {
  loading.value = true;
  try {
    const { data, total } = await props.queryApi({ ...queryParams.value, ...props.remoteParams });
    optionsTotal = total;
    return data;
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
}

let oldRemoteParams;
async function visibleChange(visible) {
  if ((visible && !unref(options).length) || !$lodash.isEqual(oldRemoteParams || {}, props.remoteParams || {})) {
    oldRemoteParams = props.remoteParams;
    loadMode.value = 'reset';
    try {
      const data = await getOptions();
      options.value = format(data);
    } catch (err) {
      console.error(err);
    }
  }
}

// 保存旧的远程搜索关键字的值
let oldRemoteKeywords = '';

const remoteMethod = debounceHandler(async (val) => {
  if (val === oldRemoteKeywords) return;
  loadMode.value = 'search';
  oldRemoteKeywords = val;
  queryParams.value[selectProps.keywordsAlias] = val;
  queryParams.value.pageNum = 1;

  try {
    const data = await getOptions();
    options.value = format(data);
  } catch (err) {
    console.error(err);
  }
}, 300);

/**
 * 滚动加载
 */
async function scrollLoad() {
  /* 已经到底了就阻止后续的获取options 的执行 */
  if (unref(options).length >= optionsTotal) return;
  loadMode.value = 'scroll';
  queryParams.value.pageNum += 1;

  try {
    const data = await getOptions();
    options.value.push(...format(data));
  } catch (err) {
    console.error(err);
  }
}
</script>

<style lang="scss">
.select-scroll-load {
  .last-option-tip {
    height: min-content;
    font-size: 12px;
    line-height: 24px;
    text-align: center;
    padding-top: 6px;
  }
}
</style>
