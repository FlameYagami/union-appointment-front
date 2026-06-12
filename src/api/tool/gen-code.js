import axios from 'axios';

import { BaseURL } from '@/config/net.config.js';
import request from '@/utils/network/request.js';

/**
 * 查询所有数据表
 * @param {String?} params.tableName  表名
 * @param {String?} params.tableComment  表描述,
 * @returns {*}
 */
export function getGenCodeListTable(params) {
  return request({
    url: '/gen-code/list-table',
    method: 'get',
    params: params
  });
}

/**
 * 查询对应表的所有字段
 * @param {String} params.tableName  表名
 * @returns {*}
 */
export function getGenCodeListColumn(params) {
  return request({
    url: '/gen-code/list-column',
    method: 'get',
    params: params
  });
}

export function getApiDocs() {
  return axios({
    /* JAVA 11 的后台需要使用 */
    url: BaseURL + '/v2/api-docs',
    /* JAVA 21 的后台需要使用 */
    // url: BaseURL + '/v3/api-docs',
    method: 'get'
  });
}
