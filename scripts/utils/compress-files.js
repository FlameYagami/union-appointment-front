import { statSync } from 'fs';

import AdmZip from 'adm-zip';

/**
 * 压缩文件
 * @param sourcePath -  源文件路径
 * @param zipPath - ZIP 文件路径
 * @param zipInsidePrefixPath - ZIP 内的路径前缀
 * @param zipComment - ZIP 文件注释
 */
export async function compressFiles(sourcePath, zipPath, zipInsidePrefixPath, zipComment) {
  if (!/.*.zip$/.test(zipPath)) {
    throw new Error('请输入正确的 ZIP 文件路径');
  }

  // 创建新的 ZIP 文件
  const zip = new AdmZip();

  // 添加目录
  zip.addLocalFolder(sourcePath, zipInsidePrefixPath);

  // 设置 ZIP 文件注释
  zip.addZipComment(zipComment || '创建于 ' + new Date().toLocaleString());

  // 写入磁盘
  await zip.writeZipPromise(zipPath);
  const stats = statSync(zipPath);

  console.info(`\n✅  压缩完成 \n✅  总大小: ${(stats.size / 1024).toFixed(2)} KB \n✅  输出文件: ${zipPath}`);
  return zip;
}
