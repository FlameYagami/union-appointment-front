import autoprefixer from 'autoprefixer';
import { defineConfig, loadEnv } from 'vite';

import { getOutputConfig } from '#scripts/utils/outputConfig.js';
import { getAppVersion, getRootDir, pathResolve } from '#scripts/utils/pathHelpers.js';
import { writeDefAesConfig } from '#scripts/writeDefAesConfig.js';
import createVitePlugins from '#vite/plugins/index.js';
import { createDevOptimizeDepsIncludes } from '#vite/scripts/dev-optimize-deps-includes.js';
import { writeGenerationConfig, writeVersionFile } from '#vite/scripts/write-file.js';

export default defineConfig((config) => {
  const rootDir = getRootDir();
  const { mode, command } = config;
  const env = loadEnv(mode, rootDir);
  const { VITE_APP_ENV, VITE_APP_REQUEST_URL, VITE_APP_REQUEST_BASE_API, VITE_APP_SERVE_PORT } = env;

  const viteCommand = { isServe: command === 'serve', isBuild: command === 'build' };

  if (viteCommand.isServe && !VITE_APP_REQUEST_URL) {
    throw new Error(`.env.${VITE_APP_ENV} 配置文件的 “VITE_APP_REQUEST_URL” 不能为空`);
  }

  if (viteCommand.isServe && !VITE_APP_SERVE_PORT) {
    throw new Error(`.env.${VITE_APP_ENV} 配置文件的 “VITE_APP_SERVE_PORT” 不能为空`);
  }

  const viteAppEnv = {
    isDev: VITE_APP_ENV === 'development',
    isProd: VITE_APP_ENV === 'production',
    isTest: VITE_APP_ENV === 'staging',
    ...env
  };

  const outConfig = getOutputConfig(VITE_APP_ENV);

  const devOptimizeDepsElementPlusIncludes = [];

  if (viteCommand.isServe) {
    writeGenerationConfig();
    devOptimizeDepsElementPlusIncludes.push(...createDevOptimizeDepsIncludes());
  }

  writeDefAesConfig();
  writeVersionFile(VITE_APP_ENV, viteCommand.isBuild);

  return {
    /**
     * 部署生产环境和开发环境下的URL。
     * 默认情况下，vite 会假设你的应用是被部署在一个域名的根路径上, 例如 https://www.xxx.vip/。
     * 如果应用被部署在一个子路径上，你就需要用这个选项指定这个子路径。
     * 例如，如果你的应用被部署在 https://www.xxx.vip/admin/，则设置 baseUrl 为 /admin/。
     */
    base: viteCommand.isBuild ? '/' : '/',
    plugins: createVitePlugins({ viteAppEnv, viteCommand, outConfig }),
    define: {
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'true',
      // 启动时注入版本，以供后面检测版本使用
      __APP_VERSION__: JSON.stringify(getAppVersion()),
      __APP_IS_BUILD__: viteCommand.isBuild,
      __APP_IS_SERVE__: viteCommand.isServe
    },
    resolve: {
      alias: {
        '@': pathResolve(import.meta.url, './src'),
        '@types-api': pathResolve(import.meta.url, './types')
      },
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
    },
    assetsInclude: ['**/*.docx', '**/*.doc', '**/*.dcm'],
    optimizeDeps: {
      include: [...devOptimizeDepsElementPlusIncludes]
    },
    build: {
      minify: 'terser', // 指定使用 terser 压缩
      terserOptions: {
        compress: {
          // 生产环境去除 debugger
          drop_debugger: true
        },
        mangle: {
          // 确保变量名被混淆
          toplevel: true
        },
        format: {
          comments: false // 删除注释
        }
      },
      sourcemap: false,
      esbuild: {
        /* 指定删除 console.log */
        pure: ['console.log'],
        drop: ['debugger']
      },
      commonjsOptions: {
        include: /node_modules|lib/
      },
      rollupOptions: {
        /* 打包时忽略文件 */
        external: [/src\/views\/tool\/gen\/.*/, /src\/views\/TEST\/.*/],
        output: {
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: (assetInfo) => {
            if (assetInfo.name?.endsWith('.css')) {
              return 'assets/css/[name]-[hash][extname]';
            }
            // 其他静态资源（图片、字体等）输出到 dist/static
            return 'assets/static/[name]-[hash][extname]';
          }
        }
      },
      outDir: outConfig.outDir
    },
    esbuild: {
      /* 指定删除 console.log */
      pure: ['console.log'],
      drop: ['debugger'],
      /* 启用自动JSX转换 */
      jsx: 'automatic',
      /* 指定JSX的导入源为Vue */
      jsxImportSource: 'vue'
    },
    server: {
      port: VITE_APP_SERVE_PORT,
      host: true,
      open: false,
      hmr: true,
      proxy: {
        [VITE_APP_REQUEST_BASE_API]: {
          target: VITE_APP_REQUEST_URL,
          changeOrigin: true,
          rewrite: (p) => p.replace(new RegExp(`^${VITE_APP_REQUEST_BASE_API}`), '/api') || ''
        }
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
          additionalData: `@use "@/assets/styles/main.scss" as *;`
        }
      },
      postcss: {
        plugins: [
          autoprefixer(),
          {
            postcssPlugin: 'internal:charset-removal',
            AtRule: {
              charset: (atRule) => {
                if (atRule.name === 'charset') {
                  atRule.remove();
                }
              }
            }
          }
        ]
      }
    }
  };
});
