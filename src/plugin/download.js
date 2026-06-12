import { saveAs } from 'file-saver';

import { $modal } from '@/plugin/modal.js';
import { $moment } from '@/plugin/tool.js';
import { blobValidate } from '@/utils/index.js';
import errorCode from '@/utils/network/errorCode.js';
import request from '@/utils/network/request.js';
import { isObjectBy } from '@/utils/validate.js';

const isEmpty = (val) => val === '' || val === undefined || val === null || Number.isNaN(val);

const FILENAME_FLAG_MAP = {
  TIMESTAMP: () => $moment().valueOf().toString(),
  DATETIME: () => $moment().format('YYYYMMDDHHmmss')
};

function formatFilename(filename) {
  return filename.replace(/\{([^}]+)\}/g, (_, key) => {
    const flag = FILENAME_FLAG_MAP[key];
    return flag ? flag() : '';
  });
}

export const $download = {
  async file(apiExpose, params, name) {
    const closeLoading = $modal.loading({ text: '正在下载数据，请稍候' });

    let newParams = params;
    /* 去除空的参数 */
    if (isObjectBy(params)) {
      const data = {};
      Object.keys(params).forEach((k) => {
        if (isEmpty(params[k])) return;
        data[k] = params[k];
      });

      newParams = data;
    }

    const filename = formatFilename(name);

    try {
      const data = await apiExpose(newParams);
      const isBlob = blobValidate(data);
      if (isBlob) {
        const blob = new Blob([data]);
        this.saveAs(blob, filename);
        $modal.msgSuccess('导出成功！');
      } else {
        this.printErrMsg(data);
      }
    } catch (err) {
      console.error('download-file-error:', err);
      $modal.msgError(err?.msg || '下载文件出现错误，请联系管理员！');
    } finally {
      closeLoading();
    }
  },
  zip(url, name) {
    const closeLoading = $modal.loading({ text: '正在下载数据，请稍候' });
    request
      .post(url, { responseType: 'blob' })
      .then((res) => {
        const isBlob = blobValidate(data);
        if (isBlob) {
          const blob = new Blob([data], { type: 'application/zip' });
          this.saveAs(blob, name);
        } else {
          this.printErrMsg(data);
        }
      })
      .catch((err) => {
        console.error('download-zip-error:', err);
        $modal.msgError('下载文件出现错误，请联系管理员！');
      })
      .finally(() => {
        closeLoading();
      });
  },
  saveAs(text, name, opts) {
    saveAs(text, name, opts);
  },

  async printErrMsg(data) {
    const resText = await data.text();
    const rspObj = JSON.parse(resText);
    const errMsg = errorCode[rspObj.code] || rspObj.msg || errorCode['default'];
    $modal.msgError(errMsg);
  }
};
