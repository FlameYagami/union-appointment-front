import ExcelJS from 'exceljs';

import { getExcelMerge } from '@/utils/excel/export.js';

/**
 * 导入excel文件
 * @param {File} file
 * @param {HeaderRow} headerRow
 * @returns {Promise<unknown>}
 */
export async function importExcelToData(file, headerRow) {
  const buffer = await readFile(file);
  const workbook = await getWorkbook(buffer);

  const excelData = new Map();

  workbook.eachSheet((worksheet, id) => {
    if (id !== 14 && id !== 13) return;
    // 获取第一行的标题
    const headers = getHandlers(worksheet, headerRow);

    const data = [];

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber <= headerRow.end) return;
      data.push(row.values.slice(1));
    });

    excelData.set(worksheet.name, {
      headers,
      data
    });
  });
  return excelData;
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const fileReader = new FileReader();
    // 二进制字符串的形式加载文件
    fileReader.readAsArrayBuffer(file);
    fileReader.onload = (ev) => {
      resolve(ev.target.result);
    };
    fileReader.onerror = (err) => {
      console.error(err);
      reject(err);
    };
  });
}

async function getWorkbook(buffer) {
  const workbook = new ExcelJS.Workbook();
  return await workbook.xlsx.load(buffer);
}

/**
 * 获取表头
 * @param worksheet
 * @param {HeaderRow} headerRow - 表头行
 */
function getHandlers(worksheet, headerRow) {
  return worksheet
    .getRows(headerRow.start, headerRow.end - headerRow.start + 1)
    .map((row) => row.values.slice(1))
    .map((row) => row.map((cell) => (typeof cell === 'string' ? cell?.replace(/\s*/g, '') : null)));
}
