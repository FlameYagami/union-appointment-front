import AutoImport from 'unplugin-auto-import/vite';
import IconsResolver from 'unplugin-icons/resolver';
import Icons from 'unplugin-icons/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';
import Components from 'unplugin-vue-components/vite';

function createUnPlugin() {
  return [
    AutoImport({
      imports: ['vue', 'pinia', 'vue-i18n', 'vue-router', '@vueuse/core'],
      resolvers: [
        ElementPlusResolver(),
        // 自动导入图标组件
        IconsResolver({
          prefix: 'Icon'
        })
      ],
      dts: 'src/auto-imports.d.ts',
      eslintrc: {
        enabled: true, // ⭐ 新版本需要手动开启
        filepath: '.eslintrc-auto-import.json',
        globalsPropValue: true
      }
    }),
    Components({
      resolvers: [
        // 自动注册图标组件
        IconsResolver({
          enabledCollections: ['ep']
        }),
        // 自动导入 Element Plus 组件
        ElementPlusResolver()
      ],
      dirs: ['src/components'],
      dts: 'src/components.d.ts'
    }),
    Icons({
      autoInstall: true
    })
  ];
}

export default createUnPlugin;
