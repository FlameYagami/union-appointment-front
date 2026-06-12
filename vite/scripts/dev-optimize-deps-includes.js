import fs from 'node:fs';

const ignoreArr = ['collection', 'focus-trap', 'roving-focus-group', 'slot', 'tooltip-v2', 'visual-hidden'];
/**
 * 解决 optimized dependencies changed. reloading
 * 原因: 在使用ElementPlus的自动导入的时候,每次当页面用到新的组件时就会触发重新编译,导致页面刷新;
 */
export function createDevOptimizeDepsIncludes() {
  const devOptimizeDepsElementPlusIncludes = [
    'element-plus/es',
    'tinymce/tinymce',
    '@tinymce/tinymce-vue',
    'tinymce/themes/silver',
    'tinymce/themes/silver/theme',
    'tinymce/icons/default',
    'tinymce/models/dom',
    'uuid',
    'exceljs',
    'cornerstone-core',
    'dicom-parser',
    'cornerstone-wado-image-loader',
    'moment/moment'
  ];
  fs.readdirSync('node_modules/element-plus/es/components').forEach((dir) => {
    if (ignoreArr.includes(dir)) return;
    const isDir = fs.statSync('node_modules/element-plus/es/components/' + dir).isDirectory();
    if (isDir) {
      devOptimizeDepsElementPlusIncludes.push(
        `element-plus/es/components/${dir}/style/css`,
        `element-plus/es/components/${dir}/style/index`
      );
    }
  });

  return devOptimizeDepsElementPlusIncludes;
}
