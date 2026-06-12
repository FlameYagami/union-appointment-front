import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import eslintPlugin from 'vite-plugin-eslint';
import stylelintPlugin from 'vite-plugin-stylelint';
import VitePluginVueDevTools from 'vite-plugin-vue-devtools';

import { createObfuscator } from '#vite/plugins/obfuscator.js';

import createCompression from './compression.js';
import createSvgIcon from './svg-icon.js';
import createUnPlugin from './unplugin.js';

export default function createVitePlugins({ viteAppEnv, viteCommand, outConfig }) {
  const enableVueDevTools = false;
  const vitePlugins = [];
  if (viteCommand.isBuild) {
    vitePlugins.push(...createCompression(viteAppEnv), createObfuscator());
  } else if (viteAppEnv.isDev) {
    if (enableVueDevTools) {
      vitePlugins.push(VitePluginVueDevTools({ launchEditor: 'webstorm' }));
    }
  }

  const vitePluginsArr = [vue(), vueJsx(), createSvgIcon(viteCommand.isBuild), createUnPlugin()];

  if (viteAppEnv.VITE_APP_ENABLE_LINT === 'true') {
    vitePluginsArr.push(
      eslintPlugin(),
      stylelintPlugin({
        include: ['**/*.{vue,css,scss,less}'],
        fix: false
      })
    );
  }

  vitePlugins.push(...vitePluginsArr);
  return vitePlugins;
}
