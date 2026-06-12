import fs from 'node:fs';
import path from 'path';

import { formatDate } from '#scripts/utils/dateHelpers.js';
import { getAppVersion, getRootDir } from '#scripts/utils/pathHelpers.js';

/**
 * 写入代码生成器配置文件
 */
export function writeGenerationConfig() {
  try {
    // 代码生成器生成路径
    fs.writeFileSync(
      path.join(getRootDir(), 'src/views/tool/gen/generation.config.js'),
      `export default { rootDir: "${getRootDir().replaceAll('\\', '\\\\')}" };`
    );
  } catch (error) {
    console.error(`\n❌ 写入代码生成器配置文件失败`, error);
  }
}

/**
 * 写入版本文件
 * @param appEnv 环境变量
 * @param isBuild 是否是构建
 */
export function writeVersionFile(appEnv, isBuild) {
  try {
    const VERSION = getAppVersion();
    const VERSION_FILE_PATH = path.join(getRootDir(), 'public/version.json');
    const versionFileContent = { version: VERSION, time: formatDate(), env: appEnv, isBuild: isBuild };

    fs.writeFileSync(VERSION_FILE_PATH, JSON.stringify(versionFileContent));

    console.info(`\n✅  版本文件写入成功! \n✅  版本号: ${VERSION}\n✅  文件路径: ${VERSION_FILE_PATH}`);
  } catch (error) {
    console.error(`\n❌ 写入版本文件失败`, error);
    process.exit(1);
  }
}
