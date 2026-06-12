import { $download } from '@/plugin/download.js';
import { $modal } from '@/plugin/modal.js';

/**
 * @description 表格数据导出
 * @param options
 * @param {Function} options.apiExport - 导出数据的API方法
 * @param {Object} options.queryParams - 导出参数
 * @param {String} options.filename - 导出的文件名
 * @param {String} options.msg - 导出确认弹窗的提示信息
 * @param {Array} options.selectedRows - 选中的行 (勾选导出需要的参数)
 * @param {String} options.idAlias - 列表中每一项的ID字段别名 (勾选导出需要的参数)
 * @param {String} options.idListAlias - 导出参数中ID列表的字段别名 (勾选导出需要的参数)
 * @param {Boolean} options.returnPromise - 是否返回Promise对象
 * @returns {Promise<void>} - 如果returnPromise为true，则返回Promise对象，否则无返回值
 */
export const useTableExport = (options) => {
  const {
    apiExport,
    queryParams,
    filename,
    msg = '是否确认导出[{FILENAME}]表格?',
    selectedRows,
    idAlias = 'id',
    idListAlias = 'idList',
    returnPromise = false
  } = options;

  const { resolve, reject, promise } = Promise.withResolvers();

  const message = msg.replace('{FILENAME}', filename);
  const params = typeof queryParams === 'function' ? queryParams() : { ...toValue(queryParams) };

  params[idListAlias] = toValue(selectedRows)
    .map((item) => item[idAlias])
    .filter(Boolean);

  $modal
    .confirm(message)
    .then(() => $download.file(apiExport, params, `${filename}_{DATETIME}.xlsx`))
    .then(() => resolve())
    .catch((err) => {
      reject(err);
    });

  if (returnPromise) return promise;
};
