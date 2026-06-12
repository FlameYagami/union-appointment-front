import babelParser from '@babel/eslint-parser';
import eslintJs from '@eslint/js';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import eslintPluginImport from 'eslint-plugin-import';
import eslintPluginPrettier from 'eslint-plugin-prettier';
import vuePlugin from 'eslint-plugin-vue';
import globals from 'globals';
import vueParser from 'vue-eslint-parser';

export default [
  /* 基础配置 */
  {
    files: ['**/*.{js,jsx,ts,tsx,vue}'],
    /* 核心推荐规则 */
    ...eslintJs.configs['recommended'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.es2021
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true
        }
      }
    },
    plugins: {
      import: eslintPluginImport
    },
    rules: {
      // 基本规则
      'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      'no-var': 'error',
      'prefer-const': 'error',
      'consistent-this': ['error', 'that'],
      /* 防止直接调用对象的原型方法(Object.prototype 方法, 如 hasOwnProperty) 以避免对象上被覆盖或污染原型链导致的潜在错误。*/
      'no-prototype-builtins': 'error',
      /* 推荐使用对象扩展运算符 ... 而不是使用 Object.assign() 进行对象的浅拷贝 */
      'prefer-object-spread': 'error',
      /* 数组提供了多个过滤、映射等方法，如果你忘记加入 return，那么大概率会出现错误，如果你不想 return 结果，应该考虑使用 forEach。 */
      'array-callback-return': 'error',
      /* 访问和使用对象的多个属性时强制使用对象解构而不是通过成员表达式访问属性; 当你的函数有多个返回值的时候，建议使用对象解构而不是数组解构： */
      'prefer-destructuring': 'off',
      /* 禁止使用 arguments 变量，使用剩余参数。 */
      'prefer-rest-params': 'error',
      /* 强制默认参数位于最后，这使得调用时，如果要传递于默认参数一致的值，或者不想传值时，传递的参数中无需加入那些无意义的 undefined。 */
      'default-param-last': 'error',
      /* 禁止使用 Function 构造函数来创建新函数，以这种方式创建函数会类似于 eval() 的字符串，会带来安全问题。 */
      'no-new-func': 'error',
      /* 禁止修改参数。如果你操作了作为参数传入的对象，这将会产生副作用。 */
      'no-param-reassign': 'error',
      /* 禁止使用一元运算符 ++ 和 --。因为如果你失误在变量与运算符中间增加了空格，那么相当于增加了一个分号，直接改变了代码的语义导致错误。 */
      'no-plusplus': 'off',
      /* 使用 === 和 !== 而不是==和 !=。 */
      'eqeqeq': 'error',
      /*
       在 switch 语句中，禁止在 case 或 default 子句中进行声明（如 let、const、function 和 class）。
       原因是 JavaScript 的 switch 语句的设计中，整个 switch 块有一个共享的词法环境，
       所以在一个 case 子句中声明的变量在整个 switch 块中都是可见的，如果这样做的话话出现意想不到的情况。
       */
      'no-case-declarations': 'error',
      /* 禁止不必要的三元运算语句。 */
      'no-unneeded-ternary': ['error', { 'defaultAssignment': false }],
      /* 禁用指定的全局变量。 */
      'no-restricted-globals': [
        'error',
        'event', // 禁止直接用 event
        'fdescribe', // 阻止只跑一个测试（Jest、Mocha 常见问题）
        'name', // 防止误用 window.name
        'length', // 防止误用 window.length
        'status' // 防止误用 window.status
      ],
      'import/order': [
        'error',
        {
          // 分组顺序：内建模块 > 外部库 > 内部别名 > 样式 > 相对路径
          groups: ['builtin', 'external', 'internal', 'index', 'sibling', 'parent', 'object', 'type'],
          pathGroups: [
            // 内部路径（@/）
            {
              pattern: '@/**',
              group: 'internal',
              position: 'after'
            },
            // 样式文件单独分组
            {
              pattern: '**/*.?(css|scss|sass|less|styl)',
              group: 'index', // 让它靠后显示
              position: 'after'
            }
          ],
          pathGroupsExcludedImportTypes: ['builtin'],
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true
          }
        }
      ],
      /* 强制所有本地导入带后缀（除 npm 包外）*/
      'import/extensions': [
        'error',
        'ignorePackages',
        {
          js: 'always',
          jsx: 'always',
          ts: 'always',
          tsx: 'always',
          vue: 'always'
        }
      ]
    },
    settings: {
      'import/resolver': {
        typescript: {
          // 支持 tsconfig 的路径别名
          alwaysTryTypes: true,
          project: ['./tsconfig.json']
        },
        node: {
          extensions: ['.js', '.jsx', '.ts', '.tsx', '.vue']
        }
      }
    }
  },

  /* TypeScript 配置 */
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: './tsconfig.json',
        ecmaFeatures: {
          jsx: true
        }
      }
    },
    plugins: {
      '@typescript-eslint': tsPlugin
    },
    rules: {
      ...tsPlugin.configs['recommended'].rules,
      ...tsPlugin.configs['stylistic'].rules,
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-unused-vars': ['off', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/no-unused-expressions': [
        'error',
        {
          'allowShortCircuit': true /* 允许短路表达式 */,
          'allowTernary': true /* 允许三元表达式 */,
          'allowTaggedTemplates': true /* 允许模板字符串标签表达式 */
        }
      ],
      /* 建议使用 for-of 循环代替经典的 for 循环（用于遍历数组时） */
      '@typescript-eslint/prefer-for-of': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/no-this-alias': 'off',
      /* 一些打包工具（如 Vite、Rollup）默认不支持 .ts 后缀的导入所以对.ts .tsx的后缀进行特殊处理 */
      'import/extensions': [
        'error',
        'ignorePackages',
        {
          js: 'always',
          jsx: 'always',
          ts: 'never',
          tsx: 'never',
          vue: 'always'
        }
      ]
    },
    settings: {
      'import/resolver': {
        typescript: {
          // 支持 tsconfig 的路径别名
          alwaysTryTypes: true,
          project: ['./tsconfig.json']
        },
        node: {
          extensions: ['.js', '.jsx', '.vue']
        }
      }
    }
  },

  /* Vue 配置 */
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        /* 为 <script lang=""> 指定 解析器 */
        parser: {
          ts: tsParser,
          tsx: tsParser,
          js: babelParser,
          jsx: babelParser
        },
        ecmaFeatures: {
          jsx: true
        },
        babelOptions: {
          presets: [
            ['@babel/preset-env', { targets: { node: 'current' } }],
            '@vue/babel-preset-jsx' // 添加 Vue JSX 预设
          ],
          plugins: ['@vue/babel-plugin-jsx'], // 添加 Vue JSX 插件
          configFile: false // 不使用外部配置文件
        },
        requireConfigFile: false // 不使用外部配置文件,
      }
    },
    plugins: {
      vue: vuePlugin
    },
    rules: {
      ...vuePlugin.configs['recommended'].rules,
      'vue/multi-word-component-names': 'off',
      'vue/jsx-uses-vars': 'error', // 检测 JSX 中使用的变量
      'vue/attribute-hyphenation': ['error', 'always', { ignore: ['/on[A-Z].+'] }],
      'vue/attributes-order': [
        'error',
        {
          order: [
            'DEFINITION', // defineProps / is / v-is
            'LIST_RENDERING', // v-for
            'CONDITIONALS', // v-if / v-else-if / v-else / v-show / v-cloak
            'RENDER_MODIFIERS', // v-pre / v-once
            'GLOBAL', // id
            'UNIQUE', // ref / key / slot
            'TWO_WAY_BINDING', // v-model
            'OTHER_DIRECTIVES', // 其他指令
            'ATTR_DYNAMIC', // :[attribute]
            'ATTR_STATIC', // 普通属性（如 class / style / type）
            'EVENTS', // @click
            'CONTENT' // v-text / v-html
          ]
        }
      ],
      'vue/require-default-prop': 'off',
      'vue/script-setup-uses-vars': 'off',
      'vue/define-macros-order': [
        'error',
        { order: ['defineOptions', 'defineProps', 'defineEmits', 'defineSlots', 'defineModel'] }
      ],
      'vue/max-attributes-per-line': 'off',
      'vue/html-self-closing': [
        'error',
        {
          html: {
            'void': 'always', // HTML 空元素：必须自闭合
            'normal': 'never', // 普通 HTML 元素：不自闭合
            'component': 'always' // 组件：总是自闭合
          },
          svg: 'always',
          math: 'always'
        }
      ],
      'vue/no-required-prop-with-default': 'off', // 检查组件 props 的定义中是否同时使用了 required: true 和 default 值
      'vue/no-v-html': 'off'
    }
  },

  /* Prettier 配置 */
  {
    plugins: {
      prettier: eslintPluginPrettier
    },
    rules: {
      'prettier/prettier': 'error'
    }
  },

  /* 忽略文件 */
  {
    ignores: ['node_modules/**', 'public/**', 'dist/**', 'src/lib/**', '*.md', '*.css', '*.json']
  }
];
