/**
 * 封装exceljs
 */
import ExcelJS from 'exceljs';
import FileSaver from 'file-saver';

import { $moment } from '@/plugin/tool.js';
import { setWatermark } from '@/utils/excel/utils.js';
import { isObjectBy } from '@/utils/validate.js';

/* 表头分隔符 - 防止表头中的父级与子级标题相同导致合并单元格异常 */
export const HEADER_SEPARATOR = '>|<';

/**
 * 导出excel文件
 * @param {ExportDataToExcelOptions} options - 导出excel选项
 * @param {string} filename - 文件名
 * @param {WatermarkConfig} watermarkConfig - 水印配置
 */
export async function exportDataToExcel(options, filename, watermarkConfig) {
  /* 创建工作簿 */
  const workbook = new ExcelJS.Workbook();
  let watermarkImage;
  if (watermarkConfig) {
    /* 获取水印 */
    const base64 = await setWatermark(watermarkConfig);
    watermarkImage = workbook.addImage({ base64, extension: 'png' });
  }

  for (const optIndex in options) {
    const { data, headers = [], sheetName, columnKeys, styleHandler } = options[optIndex];
    const tableData = getTableData(data, headers, columnKeys);

    /* 添加工作表 */
    const worksheet = workbook.addWorksheet(sheetName || `sheet${optIndex + 1}`);

    /* 添加水印 */
    if (watermarkImage !== undefined) worksheet.addBackgroundImage(watermarkImage);

    /* 插入数据 */
    worksheet.addRows(tableData);

    /* 遍历合并数组，对工作表中的单元格进行合并操作 */
    getExcelMerge(headers).forEach((item) => worksheet.mergeCells(item[0], item[1], item[2], item[3]));

    /* 设置表格样式 */
    worksheet.eachRow((row) => {
      row.eachCell((cell) => {
        /* 设置单元格border */
        cell.border = {
          top: { style: 'thin', color: { argb: 'e6e6e6' } },
          left: { style: 'thin', color: { argb: 'e6e6e6' } },
          bottom: { style: 'thin', color: { argb: 'e6e6e6' } },
          right: { style: 'thin', color: { argb: 'e6e6e6' } }
        };
      });
    });

    for (let i = 0; i < worksheet.columns.length; i++) {
      Object.assign(worksheet.columns[i], {
        key: columnKeys[i],
        /* 设置列的对齐方式 */
        alignment: {
          vertical: 'middle',
          horizontal: 'center'
        }
      });
    }

    if (styleHandler instanceof Function) await styleHandler(worksheet, headers?.length || 0);
  }

  try {
    // 导出表格文件
    const buffer = await workbook.xlsx.writeBuffer();
    const file = new Blob([buffer], { type: 'application/octet-stream' });
    const _filename = filename || 'excel_' + $moment().valueOf();
    await FileSaver.saveAs(file, `${_filename}.xlsx`);
  } catch (error) {
    console.error('Error writing excel export', error);
    return error;
  }
}

/**
 * 根据数据类型将数据转换为表格数据
 * @param data
 * @param headers
 * @param columnKeys
 * @returns {*[]}
 */
function getTableData(data, headers, columnKeys) {
  const tableData = headers.map((_) => _.map((v) => v.split(HEADER_SEPARATOR)[0]));
  if (isObjectBy(data[0])) {
    if (!Array.isArray(columnKeys)) {
      throw new Error('columnKeys must be an array');
    }
    data.forEach((item) => {
      const row = [];
      columnKeys.forEach((key) => row.push(item[key]));
      tableData.push(row);
    });
  } else if (Array.isArray(data[0])) {
    tableData.push(...data);
  } else {
    throw new Error('data must be an array of objects or arrays');
  }
  return tableData;
}

/**
 * 获取合并单元格数据
 * @param data 二维数组，包含需要合并的单元格数据
 */
export function getExcelMerge(data) {
  if (!data?.length) return [];
  // 初始化长度对象，用于存储行数和列数
  const len = { row: data.length, col: data[0].length };
  // 初始化合并数组，用于存储合并单元格的信息
  const merge = [];
  for (let i = 0; i < len.row; i++) {
    const row = data[i];
    for (let j = 0; j < len.col; j++) {
      const cell = row[j];
      // 如果当前单元格未定义，则跳过
      if (cell === undefined) continue;
      // 初始化单元格跨度对象，用于存储起始和结束的行列索引
      const cellSpan = {
        s: { r: i, c: j },
        e: { r: i, c: j }
      };
      // 检查并合并右侧相同内容的单元格
      while (cellSpan.e.c < len.col - 1 && notEmpty(row[cellSpan.e.c + 1]) && cell === row[cellSpan.e.c + 1]) {
        cellSpan.e.c++;
        delete data[i][cellSpan.e.c];
      }
      // 检查并合并下方相同内容的单元格 并将同一行内的相同列合并
      while (cellSpan.e.r < len.row - 1 && notEmpty(data[cellSpan.e.r + 1][j]) && cell === data[cellSpan.e.r + 1][j]) {
        cellSpan.e.r++;
        for (let k = j; k <= cellSpan.e.c; k++) {
          delete data[cellSpan.e.r][k];
        }
      }
      // 将当前单元格跨度的起始和结束行列索引加1，然后添加到合并数组中
      merge.push([cellSpan.s.r + 1, cellSpan.s.c + 1, cellSpan.e.r + 1, cellSpan.e.c + 1]);
    }
  }

  return merge;
}

const notEmpty = (value) => value !== undefined && value !== null;
