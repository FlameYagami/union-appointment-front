export interface IsEmptyOptions {
  /* 将零视为空 */
  treatZeroAsEmpty?: boolean;
  /* 将false视为空 */
  treatFalseAsEmpty?: boolean;
  /* 将空值视为空 */
  treatWhitespaceAsEmpty?: boolean;
}

class IsEmptyChecker<T = unknown> {
  private val: T;
  private options: IsEmptyOptions = {
    treatZeroAsEmpty: false,
    treatFalseAsEmpty: false,
    treatWhitespaceAsEmpty: true
  };

  constructor(val: T) {
    this.val = val;
  }

  /** 把 0 当空 */
  zero(): this {
    this.options.treatZeroAsEmpty = true;
    return this;
  }

  /** 把 false 当空 */
  false(): this {
    this.options.treatFalseAsEmpty = true;
    return this;
  }

  /** 把纯空格字符串当空（默认 true，可关闭） */
  whitespace(enable = true): this {
    this.options.treatWhitespaceAsEmpty = enable;
    return this;
  }

  /** 执行检查 */
  check(): boolean {
    return baseIsEmpty(this.val, this.options);
  }
}

/**
 * 核心逻辑函数（函数式与链式共用）
 */
function baseIsEmpty<T>(val: T, options: IsEmptyOptions): boolean {
  const { treatZeroAsEmpty = false, treatFalseAsEmpty = false, treatWhitespaceAsEmpty = true } = options;

  if (val === undefined || val === null) return true;

  if (typeof val === 'number' && treatZeroAsEmpty && val === 0) return true;

  if (typeof val === 'boolean' && treatFalseAsEmpty && val === false) return true;

  if (typeof val === 'string') {
    if (val === '') return true;
    if (treatWhitespaceAsEmpty && val.trim() === '') return true;
  }

  if (Array.isArray(val) && val.length === 0) return true;

  if (val instanceof Map || val instanceof Set) {
    return val.size === 0;
  }

  if (val instanceof WeakMap || val instanceof WeakSet) {
    return true;
  }

  if (typeof val === 'object') {
    return Object.keys(val as object).length === 0;
  }

  return false;
}

/**
 * isEmpty 主函数
 * - 直接调用返回 boolean
 * - `.chain(val)` 返回链式对象
 */
function _isEmpty<T = unknown>(val: T, options: IsEmptyOptions = {}): boolean {
  return baseIsEmpty(val, options);
}

_isEmpty.chain = function <T = unknown>(val: T): IsEmptyChecker<T> {
  return new IsEmptyChecker(val);
};

export default _isEmpty;
