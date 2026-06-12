import { execSync } from 'node:child_process';
import fs from 'node:fs';

import { compressFiles } from '#scripts/utils/compress-files.js';
import { formatDate } from '#scripts/utils/dateHelpers.js';
import { getOutputConfig } from '#scripts/utils/outputConfig.js';
import { getAppVersion, getRootDir } from '#scripts/utils/pathHelpers.js';

const BUILD_COMMAND_MAP = {
  production: 'vite build --mode production',
  staging: 'vite build --mode staging'
};

/**
 * 构建项目并压缩输出目录
 * @param {'production' | 'staging'} appEnv - 构建环境，例如 'production' 或 'staging'
 */
async function _build(appEnv) {
  const outConfig = getOutputConfig(appEnv);
  /* 构建命令 */
  const BUILD_COMMAND = BUILD_COMMAND_MAP[appEnv];
  /* 版本号 */
  const VERSION = getAppVersion();
  /* 项目根目录 */
  const ROOT_DIR = getRootDir();
  /* 输出目录 */
  const DIST_DIR = outConfig.outDir;
  /* 压缩包路径 */
  const ZIP_FILE_PATH = DIST_DIR + '.zip';

  console.info(
    `🔧 版本号: ${VERSION}\n🔧 项目根目录: ${ROOT_DIR}\n🔧 输出目录: ${DIST_DIR}\n🔧 压缩包路径: ${ZIP_FILE_PATH}`
  );

  /**
   * 清理旧的打包目录和压缩包
   */
  function _step_cleanup() {
    // 检查目录是否存在
    if (fs.existsSync(DIST_DIR)) {
      console.info(`\n🧹 正在删除旧的打包目录 (${DIST_DIR})`);

      try {
        fs.rmSync(DIST_DIR, { recursive: true, force: true });
        console.info(`\n✅  成功删除旧目录 ${DIST_DIR}`);
      } catch (error) {
        console.error(`\n❌ 删除目录失败 ${error.message}, 请手动删除 ${DIST_DIR}`);
        process.exit(1);
      }
    } else {
      console.info(`\nℹ️ 目录 ${DIST_DIR} 不存在，跳过删除。`);
    }

    if (fs.existsSync(ZIP_FILE_PATH)) {
      console.info(`\n🧹 正在删除旧的压缩包 (${ZIP_FILE_PATH})`);

      try {
        fs.rmSync(ZIP_FILE_PATH, { force: true });
        console.info(`\n✅  成功删除旧压缩包 ${ZIP_FILE_PATH}`);
      } catch (error) {
        console.error(`\n❌ 删除压缩包失败 ${error.message}, 请手动删除 ${ZIP_FILE_PATH}`);
        process.exit(1);
      }
    } else {
      console.info(`\nℹ️ 压缩包 ${ZIP_FILE_PATH} 不存在，跳过删除。`);
    }
  }

  /**
   * 执行打包命令
   */
  function _step_build() {
    console.info(`\n🚀 开始打包到目录 ${DIST_DIR}`);
    console.time('打包用时');
    console.time('总共用时');
    try {
      // 使用 execSync 执行打包命令
      execSync(BUILD_COMMAND, { stdio: 'inherit' });
      console.info(`✅  打包完成。`);
      console.timeEnd('打包用时');
    } catch (error) {
      console.error(`\n❌ 打包失败!`);
      process.exit(1);
    }
  }

  /**
   * 压缩输出目录
   */
  async function _step_zip() {
    console.info(`\n📦 正在压缩目录 ${DIST_DIR} 为 ${ZIP_FILE_PATH}...`);
    console.time('压缩用时');

    return compressFiles(
      DIST_DIR,
      ZIP_FILE_PATH,
      'dist',
      `版本号: ${VERSION}\n构建时间: ${formatDate()}\n构建环境: ${appEnv}`
    );
  }

  /**
   * 执行构建流程
   */
  try {
    _step_cleanup();
    _step_build();
    await _step_zip();
    console.info(`\n✨ 部署准备工作全部完成! ✨\n`);
    console.timeEnd('总共用时');
  } catch (error) {
    console.error(`\n❌ 脚本退出`, error);
    process.exit(1);
  }
}

const buildZip = {
  production() {
    _build('production');
  },
  staging() {
    _build('staging');
  }
};

export default buildZip;
