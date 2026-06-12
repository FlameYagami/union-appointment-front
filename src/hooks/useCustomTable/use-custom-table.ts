import { type Ref, ref } from 'vue';

import type {
  CustomTableColumnType,
  DataListType,
  UseCustomTableParamType,
  CtTableOperateBtnType
} from '@/components/CustomTable/types/custom-table';
import { $lodash } from '@/plugin/tool.js';

/**
 * @description 使用自定义表格组件
 */
const _useCustomTable = (param: UseCustomTableParamType) => {
  const defaultQueryParams = $lodash.cloneDeep(param.queryParams.value);

  /** 表格列配置 **/
  const columns: Ref<CustomTableColumnType> = ref(param.columns);
  /** 表格操作列配置 **/
  const operateBtnConfig: CtTableOperateBtnType[] = param.operateBtnConfig || [];
  /** 表格数据 **/
  const dataList: Ref<DataListType<any>> = ref([]);
  /** 加载状态 **/
  const loading = ref(param.loading);
  /** 查询参数 **/
  const queryParams = param.queryParams;
  /** 列表数据总条数 **/
  const total = ref(0);
  /** 显示查询条件 **/
  const showSearch = ref(true);

  /**
   * 重置查询参数
   */
  const resetQueryParams = () => {
    queryParams.value = { ...defaultQueryParams };
  };

  /**
   * 获取列表数据
   */
  const getList = async (params?: undefined) => {
    try {
      const res = await param.apiGetList(params || queryParams.value);
      dataList.value = res.data;
      total.value = res.total;
      return res;
    } catch (err) {
      console.error(err);
    }
  };

  /**
   * 查询操作
   */
  const handleQuery = async () => {
    queryParams.value.pageNum = 1;
    await getList();
  };

  return {
    queryParams,
    columns,
    operateBtnConfig,
    dataList,
    loading,
    total,
    showSearch,
    resetQueryParams,
    getList,
    handleQuery
  };
};

export default _useCustomTable;
