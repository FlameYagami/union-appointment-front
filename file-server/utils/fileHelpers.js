import { access, mkdir, readdir, readFile, stat, writeFile } from 'fs/promises';
import { F_OK } from 'node:constants';

import moment from 'moment';

import { pathResolve } from '#scripts/utils/pathHelpers.js';

/**
 * 写入文件
 * @param {String} filePath 文件路径
 * @param {Object} data 文件数据
 * @param {Boolean?} isCovered 是否覆盖已有代码生成
 * @param copyOperation 是否为复制操作
 * @returns {Promise<{msg: string, code: number}|void>}
 */
async function handleWriteFile(filePath, data, isCovered, copyOperation) {
  console.info(`
filePath = ${filePath};
isCovered = ${isCovered};
    `);
  const dirPath = filePath.split('\\').slice(0, -1).join('\\');
  try {
    await access(dirPath, F_OK);
    const isExists = await isFileExists(filePath);
    if (isExists && isCovered && !copyOperation) {
      const toPath = pathResolve(import.meta.url, '../code-back/back--' + moment().format('YYYY-MM-DD_HH-mm-ss'));
      await handleCopyFile(filePath, toPath, true);
    }
  } catch (e) {
    await mkdir(dirPath, { recursive: true });
  }
  await writeFile(filePath, data, {
    flag: 'w' // a：追加写入；w：覆盖写入
  });
  console.info(`写入 ${filePath} 成功`);
  return filePath;
}

/**
 * 复制文件/目录
 * @param {String} from 源
 * @param {String} to 目标
 * @param {Boolean?} isFirst true 把原目录内的文件/目录及原目录一起复制 false 仅复制原目录内的文件/目录
 * @returns {Promise<void>}
 */
function handleCopyFile(from, to, isFirst = false) {
  return new Promise(async (resolve) => {
    const stats = await stat(from);
    if (stats.isDirectory()) {
      const toPath = isFirst ? to + '\\' + from.split('\\').pop() : to;
      try {
        await access(toPath, F_OK);
      } catch (e) {
        await mkdir(toPath);
      }

      const dirs = await readdir(from);
      if (dirs.length > 0) {
        for (const dir of dirs) {
          await handleCopyFile(from + '\\' + dir, toPath + '\\' + dir);
        }
      }
    } else if (stats.isFile()) {
      const toPath = to + '\\' + from.split('\\').pop();
      const data = await readFile(from).then((d) => d.toString());
      await handleWriteFile(toPath, data, true, true);
      resolve();
    }
  });
}

function handleReadFile(filePath) {
  return readFile(filePath).then((d) => d.toString());
}

async function isFileExists(dirPath) {
  try {
    await access(dirPath, F_OK);
    return true;
  } catch (e) {
    return false;
  }
}

export { handleWriteFile, handleCopyFile, handleReadFile, isFileExists };
