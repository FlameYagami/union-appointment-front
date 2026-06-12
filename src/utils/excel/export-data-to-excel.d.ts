import type { Worksheet } from 'exceljs/index';

type CellValue = string | number | boolean;

/**
 * 水印配置
 */
interface WatermarkConfig {
  gap?: number[];
  fontWeight?: string;
  fontSize?: string;
  fontFamily?: string;
  text: string | string[];
  color?: string;
  bgColor?: string;
}

/**
 * 处理样式
 * @param {Worksheet} worksheet 工作簿
 * @param {number?} headerRowCount 表头行数
 */
type ExcelStyleHandlerFn = (worksheet: Worksheet, headerRowCount?: number) => void;

interface ExportDataToExcelOption {
  /**
   * 表头数据
   */
  headers?: string[][];

  /**
   * 表格数据(若data的元素为对象则必须使用columnKeys进行对应)
   */
  data: (CellValue[] | Record<string, CellValue>)[];

  /**
   * excel sheet名称
   */
  sheetName?: string;

  /**
   * 表格数据对应的列的key(data的元素为对象时，必须指定columnKeys，与表格data一一对应)
   */
  columnKeys?: string[];

  styleHandler?: ExcelStyleHandlerFn;
}

type ExportDataToExcelOptions = ExportDataToExcelOption[];

/**
 * 导入表格 的表头的起始行结束行的 number
 */
interface HeaderRow {
  start: number;
  end: number;
}
