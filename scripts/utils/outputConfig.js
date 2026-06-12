import { formatDate } from '#scripts/utils/dateHelpers.js';
import { getAppVersion, getBasename } from '#scripts/utils/pathHelpers.js';

/**
 * 创建输出配置
 * @param {'development' | 'production' | 'staging'} appEnv - 环境变量
 */
export function getOutputConfig(appEnv) {
  const appVersion = getAppVersion();
  const schemaShorthandMap = {
    development: 'dev',
    production: 'prod',
    staging: 'test'
  };
  const outConfig = {
    /** 输出文件夹名称 */
    outName: '',
    /** 输出路径 */
    outDir: '',
    /** 输出路径的的前缀 */
    outTopDir: 'dist/'
  };

  const _dateStr = formatDate('YYYY-MM-DD');
  const _env = schemaShorthandMap[appEnv];
  const _basename = getBasename();

  outConfig.outName = `${_basename}_${_env}_(${appVersion})_(${_dateStr})`;

  outConfig.outDir = outConfig.outTopDir + outConfig.outName;

  return outConfig;
}
