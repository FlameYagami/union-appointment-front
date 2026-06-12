/** @type {import("prettier").Config} */
module.exports = {
  /** 换行宽度，当代码宽度达到多少时换行*/
  printWidth: 120,

  /** 缩进的空格数量 */
  tabWidth: 2,

  /** 是否使用制表符代替空格 */
  useTabs: false,

  /** 是否在代码块结尾加上分号 */
  semi: true,

  /** 是否使用单引号替代双引号 */
  singleQuote: true,

  /**
   * 对象属性的引号处理
   * @type {'as-needed'|'consistent'|'preserve'}
   */
  quoteProps: 'preserve',

  /** jsx中是否使用单引号替代双引号 */
  jsxSingleQuote: true,

  /**
   * 末尾是否加上逗号
   * @type {'es5'|'none'|'all'}
   */
  trailingComma: 'none',

  /** 在对象，数组括号与文字之间加空格 "{ foo: bar }" */
  bracketSpacing: true,

  /** 把多行HTML (HTML, JSX, Vue, Angular)元素的>放在最后一行的末尾，而不是单独放在下一行(不适用于自关闭元素)。*/
  bracketSameLine: false,

  /**
   * 当箭头函数只有一个参数是否加括号
   * @type {'always'|'avoid'}
   * @example {
   * "always" - 始终包含括号。示例：(x) => x
   * "avoid" - 尽可能省略括号。示例：x => x
   * }
   */
  arrowParens: 'always',

  endOfLine: 'lf',

  /** HTML\VUE\JSX每行只有单个属性 */
  singleAttributePerLine: false,

  /** 这两个选项可用于格式化以给定字符偏移量（分别包括和不包括）开始和结束的代码 */
  rangeStart: 0,

  rangeEnd: Infinity,

  /** 指定要使用的解析器，不需要写文件开头的 @prettier */
  requirePragma: false,
  /** 不需要自动在文件开头插入 @prettier */
  insertPragma: false
};
