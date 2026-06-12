module.exports = {
  /* 默认配置，适用于普通 CSS 或未覆盖的文件 */
  extends: ['stylelint-config-standard', 'stylelint-config-recommended-vue'],

  plugins: ['stylelint-scss', 'stylelint-order'],

  /* 默认规则 */
  rules: {
    /* 允许 Element Plus 变量通过 property-no-unknown 过滤 */
    'custom-property-pattern': null,
    'property-no-unknown': [
      true,
      {
        ignoreProperties: ['/^--el-/'],
        ignoreSelectors: [':export']
      }
    ],

    /* 允许 vue 特殊伪类 */
    'selector-pseudo-class-no-unknown': [
      true,
      {
        ignorePseudoClasses: ['deep', 'export', 'global', 'slotted', '-internal-autofill-selected']
      }
    ],

    /* 合法类名 kebab-case + BEM */
    'selector-class-pattern': [
      /^(el-|[a-zA-Z0-9]+((--|-|__|_)[a-zA-Z0-9]+)*)$/,
      {
        message: '类名应使用 kebab-case 或 BEM 风格，例如 form-card__content'
      }
    ],

    /* 支持 SCSS 语法的 at-rule */
    'at-rule-no-unknown': null,

    /* 允许声明属性值中出现未知内容（变量、混入等） */
    'scss/at-rule-no-unknown': true,
    /* 规则要必须写成带 作用域引用 & 的形式  */
    'nesting-selector-no-missing-scoping-root': null,
    'declaration-property-value-no-unknown': null,
    'at-rule-empty-line-before': [
      'always',
      {
        except: ['blockless-after-same-name-blockless', 'first-nested'],
        ignoreAtRules: ['else', 'include'],
        ignore: ['after-comment']
      }
    ],

    /* 一些常规优化 */
    'no-empty-source': null,
    'property-no-vendor-prefix': true,
    'value-no-vendor-prefix': true,
    'selector-no-vendor-prefix': true,
    'media-feature-name-no-vendor-prefix': true,
    /* 规则用于强制颜色函数的写法风格 'modern'-现代写法 | 'legacy'-传统写法 */
    'color-function-notation': 'legacy',
    /* 强制颜色十六进制值的长度 'short'-短格式 | 'long'-长格式 */
    'color-hex-length': 'short',

    /* 顺序规则示例 */
    'order/properties-order': [
      [
        'position',
        'top',
        'right',
        'bottom',
        'left',
        'z-index',
        'display',
        'flex-direction',
        'justify-content',
        'align-items',
        'align-content',
        'order',
        'flex',
        'flex-grow',
        'flex-shrink',
        'flex-basis',
        'width',
        'min-width',
        'max-width',
        'height',
        'min-height',
        'max-height',
        'margin',
        'padding',
        'font',
        'font-size',
        'font-weight',
        'line-height',
        'letter-spacing',
        'color',
        'text-align',
        'text-decoration',
        'background',
        'background-color',
        'border',
        'border-radius',
        'border-top',
        'border-right',
        'border-bottom',
        'border-left',
        'box-shadow',
        'opacity',
        'transition',
        'transform'
      ],
      { unspecified: 'bottomAlphabetical' }
    ]
  },

  overrides: [
    {
      files: ['*.vue'],
      customSyntax: 'postcss-html',

      /* 这里可以针对 .vue 组件内样式单独覆盖规则，比如关闭某条规则 */
      rules: {
        /* 保证 CSS 选择器的书写顺序不会导致特异性（specificity）下降，从而引发样式冲突。 */
        'no-descending-specificity': null
      }
    },
    {
      files: ['*.scss'],
      customSyntax: 'postcss-scss',
      rules: {
        /* 针对 scss 的特殊规则，比如允许 @use/@forward */
        'at-rule-no-unknown': null,
        'scss/at-rule-no-unknown': true,
        /* 保证 CSS 选择器的书写顺序不会导致特异性（specificity）下降，从而引发样式冲突。 */
        'no-descending-specificity': null
      }
    }
  ],

  /* 忽略文件 */
  ignoreFiles: ['node_modules/**', 'public/**', 'dist/**', 'src/lib/**', '*.js', '*.jsx', '*.ts', '*.tsx', '*.json']
};
