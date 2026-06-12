import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';

import { optimize } from 'svgo';

import { pathResolve } from '#scripts/utils/pathHelpers.js';

/* 配置要移除的属性 */
const ATTRIBUTES_TO_REMOVE = ['fill', 'p-id', 't', 'class', 'data-name', 'data-old_color'];

/**
 * SVGO 配置
 * @type {import('svgo').Config | undefined}
 * */
const svgoConfig = {
  multipass: true,
  plugins: [
    /* 使用预设默认配置 */
    'preset-default',
    {
      name: 'removeAttrs',
      params: {
        attrs: ATTRIBUTES_TO_REMOVE
      }
    }
  ]
};

/* 处理单个 SVG 文件 */
function processSvgFile(filePath) {
  try {
    const svgContent = readFileSync(filePath, 'utf8');

    // 使用 SVGO 优化和移除属性
    const result = optimize(svgContent, svgoConfig);

    // 写入处理后的内容
    writeFileSync(filePath, result.data, 'utf8');
    console.info(`Processed: ${filePath}`);
  } catch (error) {
    console.error(`Error processing ${filePath}:`, error.message);
  }
}

/* 处理目录中的所有 SVG 文件 */
function processDirectory(directoryPath) {
  const files = readdirSync(directoryPath);

  files.forEach((file) => {
    const fullPath = join(directoryPath, file);
    const stat = statSync(fullPath);

    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (extname(fullPath).toLowerCase() === '.svg') {
      processSvgFile(fullPath);
    }
  });
}

/* 主函数 */
function main() {
  const inputPath = pathResolve(import.meta.url, '../src/assets/icons/svg');

  console.info('inputPath:', inputPath);

  if (!inputPath) {
    console.info('Usage: node svg-cleaner.js <file-or-directory>');
    process.exit(1);
  }

  const stat = statSync(inputPath);

  if (stat.isDirectory()) {
    processDirectory(inputPath);
  } else if (extname(inputPath).toLowerCase() === '.svg') {
    processSvgFile(inputPath);
  } else {
    console.info('Please provide an SVG file or directory containing SVG files');
    process.exit(1);
  }

  console.info('SVG processing completed!');
}

main();
