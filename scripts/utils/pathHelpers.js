import path from 'path';
import { fileURLToPath } from 'url';

/**
 * 获取当前文件路径
 * @param {string} importMetaUrl 当前文件路径
 * @returns {string}
 */
export function getFilePath(importMetaUrl) {
  if (/^file:\/\/\//.test(importMetaUrl)) {
    return fileURLToPath(importMetaUrl);
  } else {
    throw new Error('importMetaUrl is not a file path');
  }
}

/**
 * 获取当前文件所在目录路径
 * @param {string} importMetaUrl 当前文件路径
 * @returns {string}
 */
export function getDirPath(importMetaUrl) {
  return path.dirname(getFilePath(importMetaUrl));
}

/**
 * 路径解析
 * @param {string} importMetaUrl 当前文件路径
 * @param {...string} paths 相对于当前文件的路径
 * @returns {string}
 */
export function pathResolve(importMetaUrl, ...paths) {
  return path.resolve(getDirPath(importMetaUrl), ...paths);
}

/**
 * 获取项目根目录
 * @returns {string}
 */
export function getRootDir() {
  return pathResolve(import.meta.url, '../..');
}

/**
 * 获取项目根目录名称
 * @returns {string}
 */
export function getBasename() {
  return getRootDir().split('\\').pop();
}

/**
 * 获取项目版本
 * @returns {string}
 */
export function getAppVersion() {
  return process.env.npm_package_version;
}
